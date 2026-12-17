from django.urls import reverse

from .base import OrderFlowTestCase


class CartTests(OrderFlowTestCase):
    def test_add_to_cart_ignores_negative_quantity(self):
        self.add_to_cart(-3)
        session = self.client.session
        self.assertNotIn(str(self.variant.pk), session.get("velvet_paper_cart", {}))

    def test_add_to_cart_invalid_quantity_does_not_fail(self):
        response = self.client.post(
            reverse("pedidos:cart_add", args=[self.variant.pk]), {"quantity": "abc"}
        )
        self.assertEqual(response.status_code, 302)
        session = self.client.session
        self.assertEqual(session["velvet_paper_cart"][str(self.variant.pk)], 1)

    def test_external_next_redirect_is_blocked(self):
        response = self.client.post(
            reverse("pedidos:cart_add", args=[self.variant.pk]),
            {"quantity": 1, "next": "https://evil.example.com"},
        )
        self.assertRedirects(response, reverse("pedidos:cart"), fetch_redirect_response=False)

    def test_update_cart_cannot_add_arbitrary_variant(self):
        self.client.post(
            reverse("pedidos:cart_update"),
            {f"quantity_{self.other_variant.pk}": 2},
        )
        session = self.client.session
        self.assertNotIn(str(self.other_variant.pk), session["velvet_paper_cart"])
