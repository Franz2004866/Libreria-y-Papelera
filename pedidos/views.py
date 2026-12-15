import csv
import io
from datetime import date, datetime, time
from decimal import Decimal
from uuid import uuid4

from django.conf import settings
from django.contrib import messages
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.contrib.admin.views.decorators import staff_member_required
from django.db import transaction
from django.db.models import Sum
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from django.utils.http import url_has_allowed_host_and_scheme
from django.views import View
from django.views.generic import DetailView, ListView, TemplateView

from config.notifications import send_notification
from catalogo.models import ProductVariant
from inventario.models import InventoryMovement

from .cart import Cart
from .forms import CheckoutForm
from .models import Address, Order, OrderItem, Payment
from .services import restock_and_cancel


def parse_date(value):
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        return None


@staff_member_required
def admin_dashboard(request):
    start_value = request.GET.get("start", "")
    end_value = request.GET.get("end", "")
    start = parse_date(start_value)
    end = parse_date(end_value)

    orders = Order.objects.all()
    start_dt = timezone.make_aware(datetime.combine(start, time.min)) if start else None
    end_dt = timezone.make_aware(datetime.combine(end, time.max)) if end else None
    if start_dt:
        orders = orders.filter(created_at__gte=start_dt)
    if end_dt:
        orders = orders.filter(created_at__lte=end_dt)

    if request.GET.get("export") == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Pedido", "Fecha", "Cliente", "Estado", "Subtotal", "Impuestos", "Envio", "Total"])
        for order in orders.select_related("user").order_by("created_at"):
            writer.writerow([
                order.number, order.created_at.isoformat(), order.user.email,
                order.get_status_display(), order.subtotal, order.tax,
                order.shipping_cost, order.total,
            ])
        response = HttpResponse(output.getvalue(), content_type="text/csv; charset=utf-8")
        response["Content-Disposition"] = 'attachment; filename="reporte_ventas.csv"'
        return response

    items = OrderItem.objects.all()
    if start_dt:
        items = items.filter(order__created_at__gte=start_dt)
    if end_dt:
        items = items.filter(order__created_at__lte=end_dt)

    context = {
        "total_orders": orders.count(),
        "pending_orders": orders.filter(status=Order.Status.PENDING).count(),
        "sales_total": orders.exclude(status=Order.Status.CANCELLED).aggregate(total=Sum("total"))["total"] or Decimal("0.00"),
        "low_stock": ProductVariant.objects.filter(active=True, stock__lte=5).select_related("product").order_by("stock"),
        "recent_orders": orders.select_related("user").order_by("-created_at")[:10],
        "top_products": items.values("product_snapshot").annotate(total=Sum("quantity")).order_by("-total")[:5],
        "start": start_value,
        "end": end_value,
        "querystring": request.GET.urlencode(),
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
        try:
            quantity = int(request.POST.get("quantity", 1))
        except (TypeError, ValueError):
            quantity = 1
        if quantity <= 0:
            messages.error(request, "La cantidad debe ser mayor a cero.")
            next_url = request.POST.get("next", "")
            if not url_has_allowed_host_and_scheme(next_url, allowed_hosts={request.get_host()}, require_https=request.is_secure()):
                next_url = "pedidos:cart"
            return redirect(next_url)
        quantity = min(quantity, variant.stock)
        cart = Cart(request)
        current = cart.data.get(str(variant.id), 0)
        if current + quantity > variant.stock:
            messages.error(request, "La cantidad solicitada supera el stock disponible.")
        else:
            cart.add(variant.id, quantity)
            messages.success(request, "Producto agregado al carrito.")
        next_url = request.POST.get("next", "")
        if not url_has_allowed_host_and_scheme(next_url, allowed_hosts={request.get_host()}, require_https=request.is_secure()):
            next_url = "pedidos:cart"
        return redirect(next_url)


class UpdateCartView(View):
    def post(self, request):
        cart = Cart(request)
        for key, value in request.POST.items():
            if not key.startswith("quantity_"):
                continue
            variant_id = key.replace("quantity_", "", 1)
            if variant_id not in cart.data:
                continue
            try:
                quantity = int(value)
            except (TypeError, ValueError):
                continue
            if quantity <= 0:
                cart.remove(variant_id)
                continue
            variant = ProductVariant.objects.filter(pk=variant_id, active=True, product__active=True).first()
            if variant:
                cart.set_quantity(variant_id, min(quantity, variant.stock))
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
            shipping = Decimal("0.00") if delivery == Order.DeliveryType.PICKUP else settings.ORDER_SHIPPING_COST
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

            send_notification(
                subject=f"Pedido {order.number} confirmado - Velvet Paper",
                message=(
                    f"Hola {request.user.first_name or request.user.email},\n\n"
                    f"Tu pedido {order.number} fue confirmado por un total de Bs {order.total}.\n"
                    "Puedes seguir su estado en Mis pedidos.\n\nVelvet Paper"
                ),
                recipient_list=[request.user.email],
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
        order = Order.objects.filter(user=request.user, pk=pk).first()
        if not order:
            return redirect("pedidos:order_list")
        if restock_and_cancel(order, request.user):
            messages.success(request, "Pedido cancelado y stock restituido.")
        else:
            messages.error(request, "Este pedido ya no puede cancelarse.")
        return redirect("pedidos:order_detail", pk=pk)


ALLOWED_TRANSITIONS = {
    Order.Status.PENDING: (Order.Status.CONFIRMED, Order.Status.CANCELLED),
    Order.Status.CONFIRMED: (Order.Status.PREPARING, Order.Status.CANCELLED),
    Order.Status.PREPARING: (Order.Status.READY, Order.Status.CANCELLED),
    Order.Status.READY: (Order.Status.SHIPPED, Order.Status.DELIVERED),
    Order.Status.SHIPPED: (Order.Status.DELIVERED,),
    Order.Status.DELIVERED: (),
    Order.Status.CANCELLED: (),
}


class OperatorRequiredMixin(UserPassesTestMixin):
    allowed_groups = ("Operadores", "Administradores")

    def test_func(self):
        user = self.request.user
        return user.is_authenticated and (
            user.is_superuser
            or user.groups.filter(name__in=self.allowed_groups).exists()
        )


class OperatorOrderListView(OperatorRequiredMixin, ListView):
    model = Order
    template_name = "pedidos/operator_orders.html"
    context_object_name = "orders"

    def get_queryset(self):
        queryset = Order.objects.select_related("user").prefetch_related("items")
        status = self.request.GET.get("status", "")
        if status in dict(Order.Status.choices):
            queryset = queryset.filter(status=status)
        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        labels = dict(Order.Status.choices)
        for order in context["orders"]:
            order.next_statuses = [
                (value, labels[value]) for value in ALLOWED_TRANSITIONS.get(order.status, ())
            ]
        context["statuses"] = Order.Status.choices
        context["selected_status"] = self.request.GET.get("status", "")
        return context


class OperatorOrderUpdateView(OperatorRequiredMixin, View):
    def post(self, request, pk):
        order = get_object_or_404(Order, pk=pk)
        new_status = request.POST.get("status", "")
        if new_status not in ALLOWED_TRANSITIONS.get(order.status, ()):
            messages.error(request, "Transición de estado no permitida.")
            return redirect("pedidos:operator_orders")
        if new_status == Order.Status.CANCELLED:
            restock_and_cancel(order, request.user)
            return redirect("pedidos:operator_orders")
        order.status = new_status
        tracking = request.POST.get("tracking_reference", "").strip()
        if tracking:
            order.tracking_reference = tracking
        order.save(update_fields=["status", "tracking_reference"])
        send_notification(
            subject=f"Pedido {order.number}: {order.get_status_display()} - Velvet Paper",
            message=(
                f"Hola {order.user.first_name or order.user.email},\n\n"
                f"El estado de tu pedido {order.number} cambió a: {order.get_status_display()}."
                + (f"\nReferencia de envío: {order.tracking_reference}." if order.tracking_reference else "")
                + "\n\nVelvet Paper"
            ),
            recipient_list=[order.user.email],
        )
        messages.success(request, "Estado del pedido actualizado y cliente notificado.")
        return redirect("pedidos:operator_orders")
