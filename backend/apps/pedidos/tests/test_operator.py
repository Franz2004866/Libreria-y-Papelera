from django.core import mail
from django.urls import reverse

from ..models import Order
from .base import OrderFlowTestCase


class OperatorTests(OrderFlowTestCase):
    def test_operator_panel_requires_role(self):
        response = self.client.get(reverse("pedidos:operator_orders"))
        self.assertEqual(response.status_code, 403)

    def test_operator_can_change_status_and_notify(self):
        self.add_to_cart(1)
        self.checkout()
        order = Order.objects.get(user=self.user)
        self.client.force_login(self.operator)
        response = self.client.post(
            reverse("pedidos:operator_status", args=[order.pk]), {"status": "confirmado"}
        )
        self.assertRedirects(response, reverse("pedidos:operator_orders"))
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.CONFIRMED)
        self.assertIn("Confirmado", mail.outbox[-1].subject)

    def test_operator_rejects_invalid_transition(self):
        self.add_to_cart(1)
        self.checkout()
        order = Order.objects.get(user=self.user)
        self.client.force_login(self.operator)
        self.client.post(
            reverse("pedidos:operator_status", args=[order.pk]), {"status": "entregado"}
        )
        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.PENDING)
