from django.contrib.auth.models import Group
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Crea los grupos iniciales de Velvet Paper"

    def handle(self, *args, **options):
        for name in ("Clientes", "Operadores", "Administradores"):
            group, created = Group.objects.get_or_create(name=name)
            if created:
                self.stdout.write(self.style.SUCCESS(f"Grupo creado: {group.name}"))
            else:
                self.stdout.write(f"El grupo ya existe: {group.name}")
        self.stdout.write(self.style.SUCCESS("Configuración de grupos finalizada."))
