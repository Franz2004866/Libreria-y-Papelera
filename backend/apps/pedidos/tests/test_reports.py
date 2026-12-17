from django.urls import reverse

from ..models import Order
from .base import OrderFlowTestCase


class ReportTests(OrderFlowTestCase):
    def test_dashboard_requires_staff(self):
        response = self.client.get(reverse("pedidos:admin_dashboard"))
        self.assertNotEqual(response.status_code, 200)

    def test_dashboard_period_filter_and_csv(self):
        self.add_to_cart(1)
        self.checkout()
        order = Order.objects.get(user=self.user)
        self.client.force_login(self.admin)
        response = self.client.get(
            reverse("pedidos:admin_dashboard"), {"start": "2026-01-01", "end": "2030-12-31"}
        )
        self.assertContains(response, order.number)
        csv_response = self.client.get(
            reverse("pedidos:admin_dashboard"),
            {"start": "2026-01-01", "end": "2030-12-31", "export": "csv"},
        )
        self.assertEqual(csv_response.status_code, 200)
        self.assertIn(order.number, csv_response.content.decode())
