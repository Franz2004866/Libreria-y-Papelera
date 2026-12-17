from django.urls import path

from . import views

app_name = "accounts"

urlpatterns = [
    path("registro/", views.register, name="register"),
    path("ingresar/", views.login, name="login"),
    path("salir/", views.logout, name="logout"),
    path("perfil/", views.profile, name="profile"),
    path("privacidad/", views.privacy, name="privacy"),
    path("terminos/", views.terms, name="terms"),
    path("recuperar/", views.password_reset, name="password_reset"),
    path("recuperar/enviado/", views.password_reset_done, name="password_reset_done"),
    path(
        "recuperar/<uidb64>/<token>/",
        views.password_reset_confirm,
        name="password_reset_confirm",
    ),
    path(
        "recuperar/completado/",
        views.password_reset_complete,
        name="password_reset_complete",
    ),
]
