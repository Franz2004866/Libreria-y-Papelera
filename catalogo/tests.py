import tempfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse

from .models import Category, Product, ProductVariant


class CatalogTests(TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        self.category = Category.objects.create(name="Pruebas")
        self.product = Product.objects.create(name="Cuaderno de prueba", category=self.category)
        ProductVariant.objects.create(
            product=self.product, sku="BASE-001", name="Única", price="30.00", stock=2
        )

    def test_active_product_appears_in_catalog(self):
        response = self.client.get(reverse("catalogo:list"))
        self.assertContains(response, self.product.name)
        self.assertContains(response, "Disponible")

    def test_search_by_name(self):
        Product.objects.create(name="Agenda única", category=self.category)
        response = self.client.get(reverse("catalogo:list"), {"q": "agenda"})
        self.assertContains(response, "Agenda única")
        self.assertNotContains(response, "Cuaderno de prueba")

    def test_filter_by_category(self):
        other = Category.objects.create(name="Otros")
        Product.objects.create(name="Producto ajeno", category=other)
        response = self.client.get(reverse("catalogo:list"), {"category": self.category.pk})
        self.assertContains(response, self.product.name)
        self.assertNotContains(response, "Producto ajeno")

    def test_invalid_price_filter_does_not_fail(self):
        response = self.client.get(reverse("catalogo:list"), {"min_price": "abc"})
        self.assertEqual(response.status_code, 200)

    def test_valid_price_filter(self):
        ProductVariant.objects.create(product=self.product, sku="P-1", name="Única", price="50.00", stock=2)
        expensive = Product.objects.create(name="Producto caro", category=self.category)
        ProductVariant.objects.create(product=expensive, sku="P-2", name="Única", price="90.00", stock=2)
        response = self.client.get(reverse("catalogo:list"), {"min_price": "80"})
        self.assertContains(response, "Producto caro")
        self.assertNotContains(response, self.product.name)

    def test_pagination_controls(self):
        for index in range(15):
            Product.objects.create(name=f"Producto {index:02d}", category=self.category)
        response = self.client.get(reverse("catalogo:list"))
        self.assertTrue(response.context["is_paginated"])
        self.assertContains(response, "Página 1 de 2")
        response = self.client.get(reverse("catalogo:list"), {"page": 2})
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Página 2 de 2")

    def test_product_image_is_displayed(self):
        with override_settings(MEDIA_ROOT=self.temp_dir.name):
            self.product.image = SimpleUploadedFile("portada.png", b"contenido", content_type="image/png")
            self.product.save()
            response = self.client.get(reverse("catalogo:detail", args=[self.product.pk]))
            self.assertContains(response, "<img")
            self.assertContains(response, self.product.image.url)
