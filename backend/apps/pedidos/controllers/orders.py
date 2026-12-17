from django.contrib import messages
from django.contrib.auth.views import redirect_to_login
from django.shortcuts import get_object_or_404
from django.urls import reverse

from backend.core.mvc import BaseController, ControllerResult
from ..models import Order
from ..services import restock_and_cancel


class OrderListController(BaseController):
    def handle(self):
        if not self.request.user.is_authenticated:
            return redirect_to_login(self.request.get_full_path(), reverse("accounts:login"))
        orders = Order.objects.filter(user=self.request.user).prefetch_related("items")
        return ControllerResult(template="pedidos/order_list.html", context={"orders": orders})


class OrderDetailController(BaseController):
    def handle(self):
        if not self.request.user.is_authenticated:
            return redirect_to_login(self.request.get_full_path(), reverse("accounts:login"))
        order = get_object_or_404(
            Order.objects.filter(user=self.request.user).prefetch_related("items", "payment"),
            pk=self.kwargs["pk"],
        )
        return ControllerResult(template="pedidos/order_detail.html", context={"order": order})


class CancelOrderController(BaseController):
    def handle(self):
        if not self.request.user.is_authenticated:
            return redirect_to_login(self.request.get_full_path(), reverse("accounts:login"))
        order = Order.objects.filter(user=self.request.user, pk=self.kwargs["pk"]).first()
        if not order:
            return ControllerResult(redirect_to="pedidos:order_list")
        if restock_and_cancel(order, self.request.user):
            messages.success(self.request, "Pedido cancelado y stock restituido.")
        else:
            messages.error(self.request, "Este pedido ya no puede cancelarse.")
        return ControllerResult(
            redirect_to=reverse("pedidos:order_detail", kwargs={"pk": self.kwargs["pk"]})
        )
