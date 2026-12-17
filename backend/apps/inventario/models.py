from django.conf import settings
from django.db import models

from backend.apps.catalogo.models import ProductVariant


class InventoryMovement(models.Model):
    class MovementType(models.TextChoices):
        ENTRY = "entrada", "Entrada"
        EXIT = "salida", "Salida"
        ADJUSTMENT = "ajuste", "Ajuste"

    variant = models.ForeignKey(ProductVariant, on_delete=models.PROTECT, related_name="inventory_movements")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="inventory_movements")
    movement_type = models.CharField("tipo", max_length=20, choices=MovementType.choices)
    quantity = models.PositiveIntegerField("cantidad")
    previous_stock = models.PositiveIntegerField("stock anterior")
    new_stock = models.PositiveIntegerField("stock nuevo")
    reason = models.CharField("motivo", max_length=255, blank=True)
    created_at = models.DateTimeField("fecha", auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        verbose_name = "movimiento de inventario"
        verbose_name_plural = "movimientos de inventario"
