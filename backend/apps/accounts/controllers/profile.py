from django.contrib import messages
from django.contrib.auth.views import redirect_to_login
from django.urls import reverse

from backend.core.mvc import BaseController, ControllerResult
from ..forms import ProfileForm


class ProfileController(BaseController):
    def handle(self):
        if not self.request.user.is_authenticated:
            return redirect_to_login(self.request.get_full_path(), reverse("accounts:login"))

        form = ProfileForm(self.request.POST or None, instance=self.request.user)
        if self.request.method == "POST" and form.is_valid():
            form.save()
            messages.success(self.request, "Tu perfil fue actualizado.")
            return ControllerResult(redirect_to=reverse("accounts:profile"))

        return ControllerResult(template="accounts/profile.html", context={"form": form})
