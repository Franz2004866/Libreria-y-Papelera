import tempfile

from django.test import TestCase

from ..models import Category, Product, ProductVariant


class CatalogTestCase(TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        self.category = Category.objects.create(name="Pruebas")
        self.product = Product.objects.create(name="Cuaderno de prueba", category=self.category)
        ProductVariant.objects.create(
            product=self.product, sku="BASE-001", name="Única", price="30.00", stock=2
        )
