from django.contrib.admin.views.decorators import staff_member_required

from backend.core.mvc import mvc_view
from . import controllers

admin_dashboard = staff_member_required(mvc_view(controllers.AdminDashboardController))
cart = mvc_view(controllers.CartController)
cart_add = mvc_view(controllers.AddToCartController)
cart_update = mvc_view(controllers.UpdateCartController)
cart_remove = mvc_view(controllers.RemoveCartController)
checkout = mvc_view(controllers.CheckoutController)
order_list = mvc_view(controllers.OrderListController)
order_detail = mvc_view(controllers.OrderDetailController)
order_cancel = mvc_view(controllers.CancelOrderController)
operator_orders = mvc_view(controllers.OperatorOrdersController)
operator_status = mvc_view(controllers.OperatorStatusController)
