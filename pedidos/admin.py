from django.contrib import admin

from .models import Address, Order, OrderItem, Payment


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ("user", "alias", "city", "is_primary")
    search_fields = ("user__email", "city", "street")


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product_snapshot", "variant_snapshot", "sku_snapshot", "unit_price", "subtotal")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("number", "user", "status", "delivery_type", "total", "created_at")
    list_filter = ("status", "delivery_type", "created_at")
    search_fields = ("number", "user__email")
    inlines = (OrderItemInline,)


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("order", "method", "status", "amount", "paid_at")
    list_filter = ("method", "status")
    search_fields = ("order__number", "reference")
