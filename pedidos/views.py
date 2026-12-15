from decimal import Decimal
from uuid import uuid4

from django.contrib import messages
from django.contrib.auth.mixins import LoginRequiredMixin
from django.contrib.admin.views.decorators import staff_member_required
from django.conf import settings
from django.db import transaction
from django.db.models import Sum
from django.core.mail import send_mail
from django.shortcuts import get_object_or_404, redirect, render
from django.urls import reverse_lazy
from django.views import View
from django.views.generic import DetailView, ListView, TemplateView

from catalogo.models import ProductVariant
from inventario.models import InventoryMovement

from .cart import Cart
from .forms import CheckoutForm
from .models import Address, Order, OrderItem, Payment


@staff_member_required
def admin_dashboard(request):
    orders = Order.objects.all()
    context = {
        "total_orders": orders.count(),
        "pending_orders": orders.filter(status=Order.Status.PENDING).count(),
        "sales_total": orders.exclude(status=Order.Status.CANCELLED).aggregate(total=Sum("total"))["total"] or Decimal("0.00"),
        "low_stock": ProductVariant.objects.filter(active=True, stock__lte=5).select_related("product").order_by("stock"),
        "recent_orders": orders.select_related("user").order_by("-created_at")[:10],
        "top_products": OrderItem.objects.values("product_snapshot").annotate(total=Sum("quantity")).order_by("-total")[:5],
    }
    return render(request, "pedidos/admin_dashboard.html", context)


class CartView(TemplateView):
    template_name = "pedidos/cart.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        cart = Cart(self.request)
        context.update({"cart_items": cart.items(), "cart_total": cart.total(), "cart_count": cart.count()})
        return context


class AddToCartView(View):
    def post(self, request, variant_id):
        variant = get_object_or_404(ProductVariant, pk=variant_id, active=True, product__active=True)
        quantity = int(request.POST.get("quantity", 1))
        cart = Cart(request)
        current = cart.data.get(str(variant.id), 0)
        if current + quantity > variant.stock:
            messages.error(request, "La cantidad solicitada supera el stock disponible.")
        else:
            cart.add(variant.id, quantity)
            messages.success(request, "Producto agregado al carrito.")
        return redirect(request.POST.get("next") or "pedidos:cart")


class UpdateCartView(View):
    def post(self, request):
        cart = Cart(request)
        for key, value in request.POST.items():
            if key.startswith("quantity_"):
                variant_id = key.replace("quantity_", "")
                try:
                    quantity = int(value)
                    variant = ProductVariant.objects.get(pk=variant_id)
                    cart.set_quantity(variant_id, min(quantity, variant.stock))
                except (ValueError, ProductVariant.DoesNotExist):
                    continue
        messages.success(request, "Carrito actualizado.")
        return redirect("pedidos:cart")


class RemoveFromCartView(View):
    def post(self, request, variant_id):
        Cart(request).remove(variant_id)
        return redirect("pedidos:cart")


class CheckoutView(LoginRequiredMixin, View):
    template_name = "pedidos/checkout.html"

    def get(self, request):
        cart = Cart(request)
        if not cart.items():
            messages.info(request, "Tu carrito está vacío.")
            return redirect("pedidos:cart")
        return render(request, self.template_name, {"form": CheckoutForm(user=request.user), "cart_items": cart.items(), "cart_total": cart.total()})

    def post(self, request):
        cart = Cart(request)
        form = CheckoutForm(request.POST, request.FILES, user=request.user)
        if not form.is_valid():
            return render(request, self.template_name, {"form": form, "cart_items": cart.items(), "cart_total": cart.total()})

        with transaction.atomic():
            locked_variants = {}
            for item in cart.items():
                variant = ProductVariant.objects.select_for_update().select_related("product").get(pk=item["variant"].pk)
                quantity = cart.data.get(str(variant.pk), 0)
                if quantity <= 0 or quantity > variant.stock:
                    form.add_error(None, f"No hay stock suficiente para {variant.product.name}.")
                    return render(request, self.template_name, {"form": form, "cart_items": cart.items(), "cart_total": cart.total()})
                locked_variants[variant.pk] = (variant, quantity)

            delivery = form.cleaned_data["delivery_type"]
            address = form.cleaned_data.get("address")
            if delivery == Order.DeliveryType.HOME and not address:
                address = Address.objects.create(
                    user=request.user,
                    alias=form.cleaned_data["alias"], department=form.cleaned_data["department"],
                    city=form.cleaned_data["city"], zone=form.cleaned_data["zone"],
                    street=form.cleaned_data["street"], reference=form.cleaned_data["reference"],
                    phone=form.cleaned_data["phone"],
                )
            address_snapshot = str(address) if address else "Recojo en tienda"
            subtotal = sum((variant.price * quantity for variant, quantity in locked_variants.values()), Decimal("0.00"))
            tax = (subtotal * Decimal(str(settings.ORDER_TAX_RATE))).quantize(Decimal("0.01"))
            shipping = Decimal("0.00") if delivery == Order.DeliveryType.PICKUP else Decimal("15.00")
            order = Order.objects.create(
                user=request.user, address=address, number=f"VP-{uuid4().hex[:10].upper()}",
                delivery_type=delivery, address_snapshot=address_snapshot,
                subtotal=subtotal, tax=tax, shipping_cost=shipping, total=subtotal + tax + shipping,
            )
            for variant, quantity in locked_variants.values():
                old_stock = variant.stock
                variant.stock -= quantity
                variant.save(update_fields=["stock"])
                OrderItem.objects.create(
                    order=order, variant=variant, product_snapshot=variant.product.name,
                    variant_snapshot=variant.name, sku_snapshot=variant.sku,
                    quantity=quantity, unit_price=variant.price, subtotal=variant.price * quantity,
                )
                InventoryMovement.objects.create(
                    variant=variant, user=request.user, movement_type=InventoryMovement.MovementType.EXIT,
                    quantity=quantity, previous_stock=old_stock, new_stock=variant.stock,
                    reason=f"Pedido {order.number}",
                )
            payment_status = Payment.Status.REVIEW if form.cleaned_data["payment_method"] == Payment.Method.TRANSFER else Payment.Status.PENDING
            Payment.objects.create(
                order=order, method=form.cleaned_data["payment_method"], status=payment_status,
                amount=order.total, reference=form.cleaned_data.get("reference_payment", ""), receipt=form.cleaned_data.get("receipt"),
            )
            cart.clear()

            send_mail(
                subject=f"Pedido {order.number} recibido - Velvet Paper",
                message=f"Tu pedido {order.number} fue registrado por un total de Bs {order.total}.",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[request.user.email],
                fail_silently=True,
            )

        return redirect("pedidos:order_detail", pk=order.pk)


class OrderListView(LoginRequiredMixin, ListView):
    model = Order
    template_name = "pedidos/order_list.html"
    context_object_name = "orders"

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items")


class OrderDetailView(LoginRequiredMixin, DetailView):
    model = Order
    template_name = "pedidos/order_detail.html"
    context_object_name = "order"

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items", "payment")


class CancelOrderView(LoginRequiredMixin, View):
    def post(self, request, pk):
        with transaction.atomic():
            order = Order.objects.select_for_update().filter(user=request.user, pk=pk).first()
            if not order:
                return redirect("pedidos:order_list")
            if order.status not in (Order.Status.PENDING, Order.Status.CONFIRMED):
                messages.error(request, "Este pedido ya no puede cancelarse.")
                return redirect("pedidos:order_detail", pk=order.pk)
            for item in order.items.select_related("variant"):
                variant = ProductVariant.objects.select_for_update().get(pk=item.variant_id)
                previous = variant.stock
                variant.stock += item.quantity
                variant.save(update_fields=["stock"])
                InventoryMovement.objects.create(
                    variant=variant, user=request.user,
                    movement_type=InventoryMovement.MovementType.ENTRY,
                    quantity=item.quantity, previous_stock=previous,
                    new_stock=variant.stock, reason=f"Cancelación {order.number}",
                )
            order.status = Order.Status.CANCELLED
            order.save(update_fields=["status"])
            if hasattr(order, "payment"):
                order.payment.status = Payment.Status.REJECTED
                order.payment.save(update_fields=["status"])
        messages.success(request, "Pedido cancelado y stock restituido.")
        return redirect("pedidos:order_detail", pk=pk)
