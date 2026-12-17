from django.urls import path

from . import views

app_name = "pedidos"

urlpatterns = [
    path("panel/", views.admin_dashboard, name="admin_dashboard"),
    path("operaciones/", views.operator_orders, name="operator_orders"),
    path("operaciones/<int:pk>/estado/", views.operator_status, name="operator_status"),
    path("carrito/", views.cart, name="cart"),
    path("carrito/agregar/<int:variant_id>/", views.cart_add, name="cart_add"),
    path("carrito/actualizar/", views.cart_update, name="cart_update"),
    path("carrito/eliminar/<int:variant_id>/", views.cart_remove, name="cart_remove"),
    path("checkout/", views.checkout, name="checkout"),
    path("mis-pedidos/", views.order_list, name="order_list"),
    path("mis-pedidos/<int:pk>/", views.order_detail, name="order_detail"),
    path("mis-pedidos/<int:pk>/cancelar/", views.order_cancel, name="order_cancel"),
]
