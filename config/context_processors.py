from django.conf import settings


def site_context(request):
    user = getattr(request, "user", None)
    is_operator = bool(
        user
        and user.is_authenticated
        and (
            user.is_superuser
            or user.groups.filter(name__in=("Operadores", "Administradores")).exists()
        )
    )
    return {
        "is_operator": is_operator,
        "default_from_email": settings.DEFAULT_FROM_EMAIL,
    }
