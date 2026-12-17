from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import TestCase
from django.urls import reverse

from backend.apps.catalogo.models import Category, Product, ProductVariant

User = get_user_model()


class OrderFlowTestCase(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email="comprador@test.com", password="ClaveSegura!2026")
        self.operator = User.objects.create_user(email="operador@test.com", password="ClaveSegura!2026")
        Group.objects.get_or_create(name="Operadores")[0].user_set.add(self.operator)
        self.admin = User.objects.create_superuser(email="admin@test.com", password="ClaveSegura!2026")
        category = Category.objects.create(name="Pruebas pedidos")
        product = Product.objects.create(name="Producto de prueba", category=category)
        self.variant = ProductVariant.objects.create(
            product=product, sku="TEST-001", name="Única", price="10.00", stock=5
        )
        self.other_variant = ProductVariant.objects.create(
            product=product, sku="TEST-002", name="Otra", price="20.00", stock=5
        )
        self.client.force_login(self.user)

    def add_to_cart(self, quantity=2):
        return self.client.post(
            reverse("pedidos:cart_add", args=[self.variant.pk]), {"quantity": quantity}
        )

    def checkout(self, **extra):
        data = {"delivery_type": "recojo", "payment_method": "contra_entrega"}
        data.update(extra)
        return self.client.post(reverse("pedidos:checkout"), data)
