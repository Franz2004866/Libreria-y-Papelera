from django.core.validators import FileExtensionValidator
from django.db import models


class Category(models.Model):
    name = models.CharField("nombre", max_length=100, unique=True)
    description = models.TextField("descripción", blank=True)
    active = models.BooleanField("activa", default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("name",)
        verbose_name = "categoría"
        verbose_name_plural = "categorías"

    def __str__(self):
        return self.name


class Product(models.Model):
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    name = models.CharField("nombre", max_length=180)
    description = models.TextField("descripción", blank=True)
    image = models.FileField(
        "imagen",
        upload_to="products/",
        blank=True,
        null=True,
        validators=[FileExtensionValidator(allowed_extensions=["jpg", "jpeg", "png", "webp"])],
    )
    active = models.BooleanField("activo", default=True)
    featured = models.BooleanField("destacado", default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)
        verbose_name = "producto"
        verbose_name_plural = "productos"

    def __str__(self):
        return self.name

    @property
    def available(self):
        return any(variant.available for variant in self.variants.all())

    @property
    def display_price(self):
        prices = [variant.price for variant in self.variants.all() if variant.active]
        return min(prices) if prices else None


class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="variants")
    sku = models.CharField("SKU", max_length=50, unique=True)
    name = models.CharField("variante", max_length=120)
    attributes = models.JSONField("atributos", default=dict, blank=True)
    price = models.DecimalField("precio", max_digits=10, decimal_places=2)
    stock = models.PositiveIntegerField("stock", default=0)
    active = models.BooleanField("activa", default=True)

    class Meta:
        ordering = ("product__name", "name")
        verbose_name = "variante de producto"
        verbose_name_plural = "variantes de productos"

    def __str__(self):
        return f"{self.product.name} - {self.name}"

    @property
    def available(self):
        return self.active and self.product.active and self.stock > 0
