from django.contrib.auth.models import Group, Permission
from django.core.management.base import BaseCommand

from backend.apps.catalogo.models import Category, Product, ProductVariant
from backend.apps.inventario.models import InventoryMovement
from backend.apps.pedidos.models import Address, Order, OrderItem, Payment


OPERATOR_CODENAMES = (
    "view_order", "change_order", "view_orderitem", "view_payment",
    "view_address", "view_product", "view_productvariant", "view_inventorymovement",
)
ADMIN_MODELS = (
    Category, Product, ProductVariant, InventoryMovement,
    Address, Order, OrderItem, Payment,
)


def permissions_for(codenames):
    return Permission.objects.filter(codename__in=codenames)


class Command(BaseCommand):
    help = "Crea los grupos iniciales de Velvet Paper y asigna sus permisos (RBAC)"

    def handle(self, *args, **options):
        verbose = options["verbosity"] > 0

        def write(message, style=None):
            if verbose:
                self.stdout.write(style(message) if style else message)

        groups = {}
        for name in ("Clientes", "Operadores", "Administradores"):
            group, created = Group.objects.get_or_create(name=name)
            groups[name] = group
            if created:
                write(f"Grupo creado: {group.name}", self.style.SUCCESS)
            else:
                write(f"El grupo ya existe: {group.name}")

        operadores = groups["Operadores"]
        operadores.permissions.set(permissions_for(OPERATOR_CODENAMES))
        write(f"Permisos de operador asignados: {operadores.permissions.count()}")

        administradores = groups["Administradores"]
        admin_permissions = Permission.objects.none()
        for model in ADMIN_MODELS:
            admin_permissions = admin_permissions | Permission.objects.filter(
                content_type__app_label=model._meta.app_label,
                content_type__model=model._meta.model_name,
            )
        administradores.permissions.set(admin_permissions)
        write(f"Permisos de administrador asignados: {administradores.permissions.count()}")
        write("Configuración de roles y permisos finalizada.", self.style.SUCCESS)
