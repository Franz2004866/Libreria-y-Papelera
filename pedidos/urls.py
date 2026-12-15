from django.urls import path

from .views import (
    AddToCartView, CartView, CheckoutView, OrderDetailView, OrderListView,
    RemoveFromCartView, UpdateCartView, CancelOrderView, admin_dashboard,
    OperatorOrderListView, OperatorOrderUpdateView,
)

app_name = "pedidos"

urlpatterns = [
    path("panel/", admin_dashboard, name="admin_dashboard"),
    path("operaciones/", OperatorOrderListView.as_view(), name="operator_orders"),
    path("operaciones/<int:pk>/estado/", OperatorOrderUpdateView.as_view(), name="operator_status"),
    path("carrito/", CartView.as_view(), name="cart"),
    path("carrito/agregar/<int:variant_id>/", AddToCartView.as_view(), name="cart_add"),
    path("carrito/actualizar/", UpdateCartView.as_view(), name="cart_update"),
    path("carrito/eliminar/<int:variant_id>/", RemoveFromCartView.as_view(), name="cart_remove"),
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("mis-pedidos/", OrderListView.as_view(), name="order_list"),
    path("mis-pedidos/<int:pk>/", OrderDetailView.as_view(), name="order_detail"),
    path("mis-pedidos/<int:pk>/cancelar/", CancelOrderView.as_view(), name="order_cancel"),
]
