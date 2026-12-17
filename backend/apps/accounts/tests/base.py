from django.contrib.auth import get_user_model
from django.test import TestCase

User = get_user_model()


class AccountTestCase(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="cliente@prueba.com",
            password="Prueba!Clave2026-AB",
            first_name="Cliente",
            last_name="Prueba",
        )
