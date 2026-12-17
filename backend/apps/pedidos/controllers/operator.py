from django.contrib import messages
from django.core.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404

from backend.core.mvc import BaseController, ControllerResult
from backend.core.notifications import send_notification
from ..models import Order
from ..services import restock_and_cancel


ALLOWED_TRANSITIONS = {
    Order.Status.PENDING: (Order.Status.CONFIRMED, Order.Status.CANCELLED),
    Order.Status.CONFIRMED: (Order.Status.PREPARING, Order.Status.CANCELLED),
    Order.Status.PREPARING: (Order.Status.READY, Order.Status.CANCELLED),
    Order.Status.READY: (Order.Status.SHIPPED, Order.Status.DELIVERED),
    Order.Status.SHIPPED: (Order.Status.DELIVERED,),
    Order.Status.DELIVERED: (),
    Order.Status.CANCELLED: (),
}


def is_operator(user):
    return user.is_authenticated and (
        user.is_superuser
        or user.groups.filter(name__in=("Operadores", "Administradores")).exists()
    )


class OperatorOrdersController(BaseController):
    def handle(self):
        if not is_operator(self.request.user):
            raise PermissionDenied
        queryset = Order.objects.select_related("user").prefetch_related("items")
        status = self.request.GET.get("status", "")
        if status in dict(Order.Status.choices):
            queryset = queryset.filter(status=status)
        labels = dict(Order.Status.choices)
        orders = list(queryset)
        for order in orders:
            order.next_statuses = [
                (value, labels[value]) for value in ALLOWED_TRANSITIONS.get(order.status, ())
            ]
        context = {
            "orders": orders,
            "statuses": Order.Status.choices,
            "selected_status": status,
        }
        return ControllerResult(template="pedidos/operator_orders.html", context=context)


class OperatorStatusController(BaseController):
    def handle(self):
        if not is_operator(self.request.user):
            raise PermissionDenied
        order = get_object_or_404(Order, pk=self.kwargs["pk"])
        new_status = self.request.POST.get("status", "")
        if new_status not in ALLOWED_TRANSITIONS.get(order.status, ()):
            messages.error(self.request, "Transición de estado no permitida.")
            return ControllerResult(redirect_to="pedidos:operator_orders")
        if new_status == Order.Status.CANCELLED:
            restock_and_cancel(order, self.request.user)
            return ControllerResult(redirect_to="pedidos:operator_orders")
        order.status = new_status
        tracking = self.request.POST.get("tracking_reference", "").strip()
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
        messages.success(self.request, "Estado del pedido actualizado y cliente notificado.")
        return ControllerResult(redirect_to="pedidos:operator_orders")
