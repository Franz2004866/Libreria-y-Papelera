from decimal import Decimal, InvalidOperation

from django.db.models import Q
from django.views.generic import DetailView, ListView

from .models import Category, Product


def parse_price(value):
    try:
        return Decimal(value)
    except (InvalidOperation, TypeError, ValueError):
        return None


class ProductListView(ListView):
    model = Product
    template_name = "catalogo/product_list.html"
    context_object_name = "products"
    paginate_by = 12

    def get_queryset(self):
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
            queryset = queryset.filter(
                variants__active=True,
                variants__price__gte=min_value,
            ).distinct()
        if max_value is not None:
            queryset = queryset.filter(
                variants__active=True,
                variants__price__lte=max_value,
            ).distinct()
        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["categories"] = Category.objects.filter(active=True)
        context["query"] = self.request.GET.get("q", "")
        context["selected_category"] = self.request.GET.get("category", "")
        context["min_price"] = self.request.GET.get("min_price", "")
        context["max_price"] = self.request.GET.get("max_price", "")
        context["querystring"] = self.request.GET.urlencode()
        return context


class ProductDetailView(DetailView):
    model = Product
    template_name = "catalogo/product_detail.html"
    context_object_name = "product"

    def get_queryset(self):
        return Product.objects.filter(active=True).prefetch_related("variants")
