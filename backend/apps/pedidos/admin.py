from django.contrib import admin

from backend.core.notifications import send_notification
from .models import Address, Order, OrderItem, Payment
from .services import restock_order


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ("user", "alias", "city", "is_primary")
    search_fields = ("user__email", "city", "street")


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("variant", "product_snapshot", "variant_snapshot", "sku_snapshot", "quantity", "unit_price", "subtotal")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("number", "user", "status", "delivery_type", "total", "created_at")
    list_filter = ("status", "delivery_type", "created_at")
    search_fields = ("number", "user__email")
    inlines = (OrderItemInline,)

    def save_model(self, request, obj, form, change):
        previous_status = None
        if change and obj.pk:
            previous_status = Order.objects.filter(pk=obj.pk).values_list("status", flat=True).first()
        super().save_model(request, obj, form, change)
        if previous_status is not None and previous_status != obj.status:
            if obj.status == Order.Status.CANCELLED and previous_status in (
                Order.Status.PENDING, Order.Status.CONFIRMED
            ):
                restock_order(obj, request.user)
                if hasattr(obj, "payment"):
                    obj.payment.status = Payment.Status.REJECTED
                    obj.payment.save(update_fields=["status"])
            send_notification(
                subject=f"Pedido {obj.number}: {obj.get_status_display()} - Velvet Paper",
                message=(
                    f"Hola {obj.user.first_name or obj.user.email},\n\n"
                    f"El estado de tu pedido {obj.number} cambió a: {obj.get_status_display()}.\n\nVelvet Paper"
                ),
                recipient_list=[obj.user.email],
            )


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("order", "method", "status", "amount", "paid_at")
    list_filter = ("method", "status")
    search_fields = ("order__number", "reference")
