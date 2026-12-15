from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from catalogo.models import Category, Product, ProductVariant
from .models import Order


User = get_user_model()


class OrderFlowTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email="comprador@test.com", password="ClaveSegura!2026")
        category = Category.objects.create(name="Pruebas pedidos")
        product = Product.objects.create(name="Producto de prueba", category=category)
        self.variant = ProductVariant.objects.create(product=product, sku="TEST-001", name="Única", price="10.00", stock=5)
        self.client.force_login(self.user)

    def test_checkout_decreases_variant_stock(self):
        self.client.post(reverse("pedidos:cart_add", args=[self.variant.pk]), {"quantity": 2})
        response = self.client.post(reverse("pedidos:checkout"), {
            "delivery_type": "recojo",
            "payment_method": "contra_entrega",
        })
        self.assertEqual(response.status_code, 302)
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 3)
        self.assertEqual(Order.objects.filter(user=self.user).count(), 1)
