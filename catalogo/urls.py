from django.urls import path

from .views import ProductDetailView, ProductListView

app_name = "catalogo"

urlpatterns = [
    path("", ProductListView.as_view(), name="list"),
    path("producto/<int:pk>/", ProductDetailView.as_view(), name="detail"),
]
