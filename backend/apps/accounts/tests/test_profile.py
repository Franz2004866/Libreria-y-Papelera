from django.urls import reverse

from .base import AccountTestCase


class ProfileTests(AccountTestCase):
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
