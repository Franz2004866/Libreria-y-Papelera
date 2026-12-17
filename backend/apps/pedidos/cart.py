from decimal import Decimal

from backend.apps.catalogo.models import ProductVariant


class Cart:
    SESSION_KEY = "velvet_paper_cart"

    def __init__(self, request):
        self.session = request.session
        self.data = self.session.setdefault(self.SESSION_KEY, {})

    def add(self, variant_id, quantity=1):
        key = str(variant_id)
        quantity = int(quantity)
        if quantity <= 0:
            return
        self.data[key] = int(self.data.get(key, 0)) + quantity
        self.save()

    def set_quantity(self, variant_id, quantity):
        key = str(variant_id)
        if int(quantity) <= 0:
            self.data.pop(key, None)
        else:
            self.data[key] = int(quantity)
        self.save()

    def remove(self, variant_id):
        self.data.pop(str(variant_id), None)
        self.save()

    def clear(self):
        self.session[self.SESSION_KEY] = {}
        self.session.modified = True

    def save(self):
        self.session[self.SESSION_KEY] = self.data
        self.session.modified = True

    def items(self):
        variants = ProductVariant.objects.filter(
            id__in=self.data.keys(), active=True, product__active=True
        ).select_related("product")
        result = []
        for variant in variants:
            quantity = self.data.get(str(variant.id), 0)
            if quantity <= 0:
                continue
            result.append({
                "variant": variant,
                "quantity": quantity,
                "subtotal": variant.price * quantity,
            })
        return result

    def total(self):
        return sum((item["subtotal"] for item in self.items()), Decimal("0.00"))

    def count(self):
        return sum(value for value in self.data.values() if value > 0)
