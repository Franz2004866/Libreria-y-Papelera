from django.core import mail
from django.urls import reverse

from backend.apps.inventario.models import InventoryMovement
from ..models import Order, Payment
from .base import OrderFlowTestCase, User


class OrderTests(OrderFlowTestCase):
    def test_cancel_order_restores_stock_and_notifies(self):
        self.add_to_cart(2)
        self.checkout()
        order = Order.objects.get(user=self.user)
        response = self.client.post(reverse("pedidos:order_cancel", args=[order.pk]))
        self.assertRedirects(response, reverse("pedidos:order_detail", args=[order.pk]))
        order.refresh_from_db()
        self.variant.refresh_from_db()
        self.assertEqual(order.status, Order.Status.CANCELLED)
        self.assertEqual(order.payment.status, Payment.Status.REJECTED)
        self.assertEqual(self.variant.stock, 5)
        self.assertTrue(InventoryMovement.objects.filter(movement_type="entrada").exists())
        self.assertEqual(len(mail.outbox), 2)

    def test_customer_cannot_see_another_users_order(self):
        other = User.objects.create_user(email="otro@test.com", password="ClaveSegura!2026")
        order = Order.objects.create(
            user=other, number="VP-OTHER", delivery_type="recojo", total="10.00"
        )
        response = self.client.get(reverse("pedidos:order_detail", args=[order.pk]))
        self.assertEqual(response.status_code, 404)
