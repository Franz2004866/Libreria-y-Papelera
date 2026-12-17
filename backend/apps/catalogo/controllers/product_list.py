from decimal import Decimal, InvalidOperation

from django.core.paginator import Paginator
from django.db.models import Q

from backend.core.mvc import BaseController, ControllerResult
from ..models import Category, Product


def parse_price(value):
    try:
        return Decimal(value)
    except (InvalidOperation, TypeError, ValueError):
        return None


class ProductListController(BaseController):
    template_name = "catalogo/product_list.html"
    paginate_by = 12

    def handle(self):
        queryset = Product.objects.filter(active=True).prefetch_related("variants")
        query = self.request.GET.get("q", "").strip()
        category = self.request.GET.get("category", "").strip()
        min_price = self.request.GET.get("min_price", "").strip()
        max_price = self.request.GET.get("max_price", "").strip()

        if query:
            queryset = queryset.filter(Q(name__icontains=query) | Q(description__icontains=query))
        if category.isdigit():
            queryset = queryset.filter(category_id=category)

        min_value = parse_price(min_price) if min_price else None
        max_value = parse_price(max_price) if max_price else None
        if min_value is not None:
            queryset = queryset.filter(variants__active=True, variants__price__gte=min_value).distinct()
        if max_value is not None:
            queryset = queryset.filter(variants__active=True, variants__price__lte=max_value).distinct()

        page = Paginator(queryset, self.paginate_by).get_page(self.request.GET.get("page"))
        context = {
            "products": page,
            "page_obj": page,
            "is_paginated": page.paginator.num_pages > 1,
            "categories": Category.objects.filter(active=True),
            "query": self.request.GET.get("q", ""),
            "selected_category": self.request.GET.get("category", ""),
            "min_price": self.request.GET.get("min_price", ""),
            "max_price": self.request.GET.get("max_price", ""),
            "querystring": self.request.GET.urlencode(),
        }
        return ControllerResult(template=self.template_name, context=context)
