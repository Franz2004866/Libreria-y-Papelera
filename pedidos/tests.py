from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.urls import reverse

from catalogo.models import Category, Product, ProductVariant
from inventario.models import InventoryMovement
from .models import Order, Payment


User = get_user_model()


class OrderFlowTests(TestCase):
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
