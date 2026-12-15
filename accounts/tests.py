from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import TestCase
from django.urls import reverse


User = get_user_model()


class AccountTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="cliente@prueba.com",
            password="Prueba!Clave2026-AB",
            first_name="Cliente",
            last_name="Prueba",
        )

    def test_registration_creates_customer(self):
        response = self.client.post(
            reverse("accounts:register"),
            {
                "email": "nuevo@prueba.com",
                "first_name": "Nuevo",
                "last_name": "Cliente",
                "password1": "Prueba!Clave2026-AB",
                "password2": "Prueba!Clave2026-AB",
            },
        )
        self.assertRedirects(response, reverse("accounts:profile"))
        user = User.objects.get(email="nuevo@prueba.com")
        self.assertTrue(user.groups.filter(name="Clientes").exists())

    def test_login_uses_email(self):
        response = self.client.post(
            reverse("accounts:login"),
            {"username": "cliente@prueba.com", "password": "Prueba!Clave2026-AB"},
        )
        self.assertRedirects(response, reverse("accounts:profile"))

    def test_profile_requires_login(self):
        response = self.client.get(reverse("accounts:profile"))
        self.assertRedirects(
            response,
            f"{reverse('accounts:login')}?next={reverse('accounts:profile')}",
        )

    def test_profile_updates_current_user(self):
        self.client.force_login(self.user)
        response = self.client.post(
            reverse("accounts:profile"),
            {"first_name": "Actualizado", "last_name": "Prueba"},
        )
        self.assertRedirects(response, reverse("accounts:profile"))
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, "Actualizado")

    def test_logout(self):
        self.client.force_login(self.user)
        response = self.client.post(reverse("accounts:logout"))
        self.assertRedirects(response, reverse("accounts:login"))
