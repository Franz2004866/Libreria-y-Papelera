from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth.models import Group
from django.urls import reverse

from backend.core.mvc import BaseController, ControllerResult
from backend.core.notifications import send_notification
from ..forms import RegisterForm


class RegisterController(BaseController):
    def handle(self):
        if self.request.user.is_authenticated:
            return ControllerResult(redirect_to=reverse("accounts:profile"))

        form = RegisterForm(self.request.POST or None)
        if self.request.method == "POST" and form.is_valid():
            user = form.save()
            clientes, _ = Group.objects.get_or_create(name="Clientes")
            user.groups.add(clientes)
            login(self.request, user)
            send_notification(
                subject="Bienvenido a Velvet Paper",
                message=(
                    f"Hola {user.first_name or user.email},\n\n"
                    "Tu cuenta en Velvet Paper fue creada correctamente.\n\nVelvet Paper"
                ),
                recipient_list=[user.email],
            )
            messages.success(self.request, "Tu cuenta fue creada correctamente.")
            return ControllerResult(redirect_to=reverse("accounts:profile"))

        return ControllerResult(template="accounts/register.html", context={"form": form})
