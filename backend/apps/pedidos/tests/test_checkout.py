from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse

from ..models import Order
from .base import OrderFlowTestCase


class CheckoutTests(OrderFlowTestCase):
    def test_checkout_decreases_stock_and_notifies(self):
        self.add_to_cart(2)
        response = self.checkout()
        self.assertEqual(response.status_code, 302)
        self.variant.refresh_from_db()
        self.assertEqual(self.variant.stock, 3)
        self.assertEqual(Order.objects.filter(user=self.user).count(), 1)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("confirmado", mail.outbox[0].subject)

    def test_checkout_with_transfer_requires_proof(self):
        self.add_to_cart(1)
        response = self.checkout(payment_method="transferencia")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Order.objects.exists())

    def test_checkout_rejects_invalid_receipt(self):
        self.add_to_cart(1)
        response = self.client.post(
            reverse("pedidos:checkout"),
            {
                "delivery_type": "recojo",
                "payment_method": "transferencia",
                "receipt": SimpleUploadedFile("virus.exe", b"MZ", content_type="application/octet-stream"),
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Order.objects.exists())
