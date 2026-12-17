from django.contrib.auth.models import Group
from django.core import mail
from django.core.management import call_command
from django.urls import reverse

from .base import AccountTestCase, User


class RegistrationTests(AccountTestCase):
    def test_registration_creates_customer_and_sends_email(self):
        response = self.client.post(
            reverse("accounts:register"),
            {
                "email": "nuevo@prueba.com",
                "first_name": "Nuevo",
                "last_name": "Cliente",
                "password1": "Prueba!Clave2026-AB",
                "password2": "Prueba!Clave2026-AB",
                "accept_terms": "on",
            },
        )
        self.assertRedirects(response, reverse("accounts:profile"))
        user = User.objects.get(email="nuevo@prueba.com")
        self.assertTrue(user.groups.filter(name="Clientes").exists())
        self.assertTrue(user.terms_accepted)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("Bienvenido", mail.outbox[0].subject)

    def test_registration_requires_terms(self):
        response = self.client.post(
            reverse("accounts:register"),
            {
                "email": "sinterminos@prueba.com",
                "password1": "Prueba!Clave2026-AB",
                "password2": "Prueba!Clave2026-AB",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(User.objects.filter(email="sinterminos@prueba.com").exists())

    def test_passwords_use_argon2(self):
        self.assertTrue(self.user.password.startswith("argon2"))

    def test_legal_pages(self):
        self.assertEqual(self.client.get(reverse("accounts:privacy")).status_code, 200)
        self.assertEqual(self.client.get(reverse("accounts:terms")).status_code, 200)

    def test_setup_roles_assigns_rbac_permissions(self):
        call_command("setup_roles", verbosity=0)
        self.assertTrue(Group.objects.filter(name="Clientes").exists())
        self.assertTrue(Group.objects.get(name="Operadores").permissions.exists())
        self.assertTrue(Group.objects.get(name="Administradores").permissions.exists())
