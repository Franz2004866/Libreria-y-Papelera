from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from backend.apps.catalogo.models import Category, Product, ProductVariant
from backend.apps.pedidos.models import Order
from ..models import InventoryMovement


class InventoryMovementTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            email="inventario@test.com", password="ClaveSegura!2026"
        )
        category = Category.objects.create(name="Inventario")
        product = Product.objects.create(name="Producto con stock", category=category)
        self.variant = ProductVariant.objects.create(
            product=product, sku="INV-001", name="Única", price="12.00", stock=10
        )
        self.client.force_login(self.user)

    def test_checkout_creates_exit_movement(self):
        self.client.post(reverse("pedidos:cart_add", args=[self.variant.pk]), {"quantity": 3})
        self.client.post(reverse("pedidos:checkout"), {
            "delivery_type": "recojo", "payment_method": "contra_entrega"
        })
        movement = InventoryMovement.objects.get(movement_type=InventoryMovement.MovementType.EXIT)
        self.assertEqual(movement.quantity, 3)
        self.assertEqual(movement.previous_stock, 10)
        self.assertEqual(movement.new_stock, 7)
        self.assertEqual(movement.user, self.user)

    def test_cancel_creates_entry_movement(self):
        self.client.post(reverse("pedidos:cart_add", args=[self.variant.pk]), {"quantity": 4})
        self.client.post(reverse("pedidos:checkout"), {
            "delivery_type": "recojo", "payment_method": "contra_entrega"
        })
        order = Order.objects.get(user=self.user)
        self.client.post(reverse("pedidos:order_cancel", args=[order.pk]))
        entry = InventoryMovement.objects.get(movement_type=InventoryMovement.MovementType.ENTRY)
        self.assertEqual(entry.quantity, 4)
        self.assertEqual(entry.previous_stock, 6)
        self.assertEqual(entry.new_stock, 10)
