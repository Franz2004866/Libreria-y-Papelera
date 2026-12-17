from django.contrib import messages
from django.shortcuts import get_object_or_404
from django.utils.http import url_has_allowed_host_and_scheme

from backend.apps.catalogo.models import ProductVariant
from backend.core.mvc import BaseController, ControllerResult
from ..cart import Cart


class CartController(BaseController):
    def handle(self):
        cart = Cart(self.request)
        context = {
            "cart_items": cart.items(),
            "cart_total": cart.total(),
            "cart_count": cart.count(),
        }
        return ControllerResult(template="pedidos/cart.html", context=context)


class AddToCartController(BaseController):
    def safe_next(self):
        next_url = self.request.POST.get("next", "")
        if not url_has_allowed_host_and_scheme(
            next_url,
            allowed_hosts={self.request.get_host()},
            require_https=self.request.is_secure(),
        ):
            next_url = "pedidos:cart"
        return next_url

    def handle(self):
        variant = get_object_or_404(
            ProductVariant,
            pk=self.kwargs["variant_id"],
            active=True,
            product__active=True,
        )
        try:
            quantity = int(self.request.POST.get("quantity", 1))
        except (TypeError, ValueError):
            quantity = 1
        if quantity <= 0:
            messages.error(self.request, "La cantidad debe ser mayor a cero.")
            return ControllerResult(redirect_to=self.safe_next())

        quantity = min(quantity, variant.stock)
        cart = Cart(self.request)
        current = cart.data.get(str(variant.id), 0)
        if current + quantity > variant.stock:
            messages.error(self.request, "La cantidad solicitada supera el stock disponible.")
        else:
            cart.add(variant.id, quantity)
            messages.success(self.request, "Producto agregado al carrito.")
        return ControllerResult(redirect_to=self.safe_next())


class UpdateCartController(BaseController):
    def handle(self):
        cart = Cart(self.request)
        for key, value in self.request.POST.items():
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
            variant = ProductVariant.objects.filter(
                pk=variant_id, active=True, product__active=True
            ).first()
            if variant:
                cart.set_quantity(variant_id, min(quantity, variant.stock))
        messages.success(self.request, "Carrito actualizado.")
        return ControllerResult(redirect_to="pedidos:cart")


class RemoveCartController(BaseController):
    def handle(self):
        Cart(self.request).remove(self.kwargs["variant_id"])
        return ControllerResult(redirect_to="pedidos:cart")
