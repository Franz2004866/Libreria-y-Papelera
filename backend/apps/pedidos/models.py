from django.conf import settings
from django.db import models

from backend.apps.catalogo.models import ProductVariant


class Address(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="addresses")
    alias = models.CharField("alias", max_length=80)
    department = models.CharField("departamento", max_length=80)
    city = models.CharField("ciudad", max_length=80)
    zone = models.CharField("zona", max_length=100, blank=True)
    street = models.CharField("calle", max_length=160)
    reference = models.CharField("referencia", max_length=255, blank=True)
    phone = models.CharField("teléfono", max_length=30)
    is_primary = models.BooleanField("principal", default=False)

    class Meta:
        verbose_name = "dirección"
        verbose_name_plural = "direcciones"

    def __str__(self):
        return f"{self.alias} - {self.city}, {self.street}"


class Order(models.Model):
    class DeliveryType(models.TextChoices):
        PICKUP = "recojo", "Recojo en tienda"
        HOME = "domicilio", "Entrega a domicilio"

    class Status(models.TextChoices):
        PENDING = "pendiente", "Pendiente"
        CONFIRMED = "confirmado", "Confirmado"
        PREPARING = "preparacion", "En preparación"
        READY = "listo", "Listo para recoger"
        SHIPPED = "enviado", "Enviado"
        DELIVERED = "entregado", "Entregado"
        CANCELLED = "cancelado", "Cancelado"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="orders")
    address = models.ForeignKey(Address, on_delete=models.PROTECT, null=True, blank=True, related_name="orders")
    number = models.CharField("número de pedido", max_length=30, unique=True)
    delivery_type = models.CharField("tipo de entrega", max_length=20, choices=DeliveryType.choices)
    status = models.CharField("estado", max_length=20, choices=Status.choices, default=Status.PENDING)
    address_snapshot = models.TextField("dirección histórica", blank=True)
    tracking_reference = models.CharField("referencia de envío", max_length=120, blank=True)
    subtotal = models.DecimalField("subtotal", max_digits=12, decimal_places=2, default=0)
    tax = models.DecimalField("impuestos", max_digits=12, decimal_places=2, default=0)
    shipping_cost = models.DecimalField("costo de envío", max_digits=12, decimal_places=2, default=0)
    total = models.DecimalField("total", max_digits=12, decimal_places=2, default=0)
    created_at = models.DateTimeField("fecha", auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        verbose_name = "pedido"
        verbose_name_plural = "pedidos"

    def __str__(self):
        return self.number


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    variant = models.ForeignKey(ProductVariant, on_delete=models.PROTECT, related_name="order_items")
    product_snapshot = models.CharField(max_length=180)
    variant_snapshot = models.CharField(max_length=120)
    sku_snapshot = models.CharField(max_length=50)
    quantity = models.PositiveIntegerField("cantidad")
    unit_price = models.DecimalField("precio unitario", max_digits=12, decimal_places=2)
    subtotal = models.DecimalField("subtotal", max_digits=12, decimal_places=2)

    def __str__(self):
        return f"{self.order.number} - {self.product_snapshot}"


class Payment(models.Model):
    class Method(models.TextChoices):
        TRANSFER = "transferencia", "Transferencia bancaria"
        COD = "contra_entrega", "Pago contra entrega"

    class Status(models.TextChoices):
        PENDING = "pendiente", "Pendiente"
        REVIEW = "revision", "En revisión"
        APPROVED = "aprobado", "Aprobado"
        REJECTED = "rechazado", "Rechazado"
        PAID = "pagado", "Pagado"

    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="payment")
    method = models.CharField("método", max_length=20, choices=Method.choices)
    status = models.CharField("estado", max_length=20, choices=Status.choices, default=Status.PENDING)
    amount = models.DecimalField("monto", max_digits=12, decimal_places=2)
    reference = models.CharField("referencia", max_length=120, blank=True)
    receipt = models.FileField("comprobante", upload_to="receipts/", blank=True, null=True)
    paid_at = models.DateTimeField("fecha de pago", null=True, blank=True)

    def __str__(self):
        return f"Pago {self.order.number}"
