from decimal import Decimal
from uuid import uuid4

from django.conf import settings
from django.contrib import messages
from django.contrib.auth.views import redirect_to_login
from django.db import transaction
from django.urls import reverse

from backend.apps.catalogo.models import ProductVariant
from backend.apps.inventario.models import InventoryMovement
from backend.core.mvc import BaseController, ControllerResult
from backend.core.notifications import send_notification
from ..cart import Cart
from ..forms import CheckoutForm
from ..models import Address, Order, OrderItem, Payment


class CheckoutController(BaseController):
    template_name = "pedidos/checkout.html"

    def login_redirect(self):
        return redirect_to_login(self.request.get_full_path(), reverse("accounts:login"))

    def handle(self):
        if not self.request.user.is_authenticated:
            return self.login_redirect()

        cart = Cart(self.request)
        items = cart.items()
        if not items:
            messages.info(self.request, "Tu carrito está vacío.")
            return ControllerResult(redirect_to="pedidos:cart")

        form = CheckoutForm(
            self.request.POST if self.request.method == "POST" else None,
            self.request.FILES if self.request.method == "POST" else None,
            user=self.request.user,
        )
        if self.request.method != "POST" or not form.is_valid():
            context = {"form": form, "cart_items": items, "cart_total": cart.total()}
            return ControllerResult(template=self.template_name, context=context)

        with transaction.atomic():
            locked_variants = {}
            for item in items:
                variant = ProductVariant.objects.select_for_update().select_related("product").get(pk=item["variant"].pk)
                quantity = cart.data.get(str(variant.pk), 0)
                if quantity <= 0 or quantity > variant.stock:
                    form.add_error(None, f"No hay stock suficiente para {variant.product.name}.")
                    context = {"form": form, "cart_items": cart.items(), "cart_total": cart.total()}
                    return ControllerResult(template=self.template_name, context=context)
                locked_variants[variant.pk] = (variant, quantity)

            delivery = form.cleaned_data["delivery_type"]
            address = form.cleaned_data.get("address")
            if delivery == Order.DeliveryType.HOME and not address:
                address = Address.objects.create(
                    user=self.request.user,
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
                user=self.request.user, address=address, number=f"VP-{uuid4().hex[:10].upper()}",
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
                    variant=variant, user=self.request.user, movement_type=InventoryMovement.MovementType.EXIT,
                    quantity=quantity, previous_stock=old_stock, new_stock=variant.stock,
                    reason=f"Pedido {order.number}",
                )
            payment_status = Payment.Status.REVIEW if form.cleaned_data["payment_method"] == Payment.Method.TRANSFER else Payment.Status.PENDING
            Payment.objects.create(
                order=order, method=form.cleaned_data["payment_method"], status=payment_status,
                amount=order.total, reference=form.cleaned_data.get("reference_payment", ""),
                receipt=form.cleaned_data.get("receipt"),
            )
            cart.clear()
            send_notification(
                subject=f"Pedido {order.number} confirmado - Velvet Paper",
                message=(
                    f"Hola {self.request.user.first_name or self.request.user.email},\n\n"
                    f"Tu pedido {order.number} fue confirmado por un total de Bs {order.total}.\n"
                    "Puedes seguir su estado en Mis pedidos.\n\nVelvet Paper"
                ),
                recipient_list=[self.request.user.email],
            )

        return ControllerResult(redirect_to=reverse("pedidos:order_detail", kwargs={"pk": order.pk}))
