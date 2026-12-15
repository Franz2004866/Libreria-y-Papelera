from django.test import TestCase
from django.urls import reverse

from .models import Category, Product


class CatalogTests(TestCase):
    def setUp(self):
        category = Category.objects.create(name="Pruebas")
        self.product = Product.objects.create(name="Cuaderno de prueba", category=category, active=True)

    def test_active_product_appears_in_catalog(self):
        response = self.client.get(reverse("catalogo:list"))
        self.assertContains(response, self.product.name)
