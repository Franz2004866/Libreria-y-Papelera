from decimal import Decimal

from django.core.management.base import BaseCommand

from backend.apps.catalogo.models import Category, Product, ProductVariant


class Command(BaseCommand):
    help = "Crea categorías y productos demo para la presentación"

    def handle(self, *args, **options):
        demo = {
            "Cuadernos y libretas": [("Cuaderno Velvet A5", "Rayado", "VP-CUA-001", "35.00", 20), ("Agenda Creativa", "Lila", "VP-AGE-001", "60.00", 12)],
            "Útiles escolares": [("Set de bolígrafos", "Pastel", "VP-BOL-001", "18.00", 30), ("Marcadores decorativos", "Multicolor", "VP-MAR-001", "25.00", 15)],
            "Libros": [("Introducción a la lectura", "Tapa blanda", "VP-LIB-001", "75.00", 8)],
            "Papelería creativa": [("Kit de stickers", "Flores", "VP-STI-001", "22.00", 25)],
        }
        for category_name, products in demo.items():
            category, _ = Category.objects.get_or_create(name=category_name, defaults={"description": f"Productos de {category_name.lower()}"})
            for product_name, variant_name, sku, price, stock in products:
                product, _ = Product.objects.get_or_create(name=product_name, category=category, defaults={"description": f"Producto Velvet Paper: {product_name}"})
                ProductVariant.objects.update_or_create(product=product, sku=sku, defaults={"name": variant_name, "price": Decimal(price), "stock": stock, "active": True})
        self.stdout.write(self.style.SUCCESS("Datos demo creados o actualizados."))
