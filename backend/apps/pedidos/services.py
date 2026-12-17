from django.db import transaction

from backend.apps.catalogo.models import ProductVariant
from backend.apps.inventario.models import InventoryMovement
from backend.core.notifications import send_notification

from .models import Order, Payment


def restock_order(order, user):
    """Devuelve al stock los items de un pedido y registra los movimientos."""
    with transaction.atomic():
        locked = Order.objects.select_for_update().get(pk=order.pk)
        for item in locked.items.select_related("variant"):
            variant = ProductVariant.objects.select_for_update().get(pk=item.variant_id)
            previous = variant.stock
            variant.stock += item.quantity
            variant.save(update_fields=["stock"])
            InventoryMovement.objects.create(
                variant=variant, user=user,
                movement_type=InventoryMovement.MovementType.ENTRY,
                quantity=item.quantity, previous_stock=previous,
                new_stock=variant.stock, reason=f"Cancelación {locked.number}",
            )


def restock_and_cancel(order, user):
    """Cancela un pedido pendiente/confirmado, restituye stock y notifica."""
    with transaction.atomic():
        locked = Order.objects.select_for_update().get(pk=order.pk)
        if locked.status not in (Order.Status.PENDING, Order.Status.CONFIRMED):
            return False
        restock_order(locked, user)
        locked.status = Order.Status.CANCELLED
        locked.save(update_fields=["status"])
        if hasattr(locked, "payment"):
            locked.payment.status = Payment.Status.REJECTED
            locked.payment.save(update_fields=["status"])
        customer_email = locked.user.email
        number = locked.number
    send_notification(
        subject=f"Pedido {number} cancelado - Velvet Paper",
        message=f"Tu pedido {number} fue cancelado. El stock fue restituido.\n\nVelvet Paper",
        recipient_list=[customer_email],
    )
    return True
