from django.shortcuts import get_object_or_404

from backend.core.mvc import BaseController, ControllerResult
from ..models import Product


class ProductDetailController(BaseController):
    template_name = "catalogo/product_detail.html"

    def handle(self):
        product = get_object_or_404(
            Product.objects.prefetch_related("variants"),
            pk=self.kwargs["pk"],
            active=True,
        )
        return ControllerResult(template=self.template_name, context={"product": product})
