from django.db.models import Q
from django.views.generic import DetailView, ListView

from .models import Category, Product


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
        if min_price:
            try:
                queryset = queryset.filter(variants__price__gte=min_price).distinct()
            except (TypeError, ValueError):
                pass
        if max_price:
            try:
                queryset = queryset.filter(variants__price__lte=max_price).distinct()
            except (TypeError, ValueError):
                pass
        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["categories"] = Category.objects.filter(active=True)
        context["query"] = self.request.GET.get("q", "")
        context["selected_category"] = self.request.GET.get("category", "")
        context["min_price"] = self.request.GET.get("min_price", "")
        context["max_price"] = self.request.GET.get("max_price", "")
        return context


class ProductDetailView(DetailView):
    model = Product
    template_name = "catalogo/product_detail.html"
    context_object_name = "product"

    def get_queryset(self):
        return Product.objects.filter(active=True).prefetch_related("variants")
