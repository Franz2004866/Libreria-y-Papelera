from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth.mixins import LoginRequiredMixin
from django.contrib.auth.models import Group
from django.shortcuts import redirect, render
from django.urls import reverse_lazy
from django.views.generic import UpdateView

from config.notifications import send_notification
from .forms import ProfileForm, RegisterForm


def register(request):
    if request.user.is_authenticated:
        return redirect("accounts:profile")

    form = RegisterForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        user = form.save()
        clientes, _ = Group.objects.get_or_create(name="Clientes")
        user.groups.add(clientes)
        login(request, user)
        send_notification(
            subject="Bienvenido a Velvet Paper",
            message=(
                f"Hola {user.first_name or user.email},\n\n"
                "Tu cuenta en Velvet Paper fue creada correctamente.\n\nVelvet Paper"
            ),
            recipient_list=[user.email],
        )
        messages.success(request, "Tu cuenta fue creada correctamente.")
        return redirect("accounts:profile")

    return render(request, "accounts/register.html", {"form": form})


class ProfileView(LoginRequiredMixin, UpdateView):
    form_class = ProfileForm
    template_name = "accounts/profile.html"
    success_url = reverse_lazy("accounts:profile")

    def get_object(self, queryset=None):
        return self.request.user

    def form_valid(self, form):
        messages.success(self.request, "Tu perfil fue actualizado.")
        return super().form_valid(form)


def privacy(request):
    return render(request, "accounts/privacy.html")


def terms(request):
    return render(request, "accounts/terms.html")
