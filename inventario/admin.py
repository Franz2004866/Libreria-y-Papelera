from django.contrib import admin

from .models import InventoryMovement


@admin.register(InventoryMovement)
class InventoryMovementAdmin(admin.ModelAdmin):
    list_display = ("variant", "movement_type", "quantity", "previous_stock", "new_stock", "user", "created_at")
    list_filter = ("movement_type", "created_at")
    search_fields = ("variant__sku", "variant__product__name", "reason")
    readonly_fields = ("previous_stock", "new_stock", "created_at")
