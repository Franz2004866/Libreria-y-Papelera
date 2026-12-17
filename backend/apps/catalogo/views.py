from backend.core.mvc import mvc_view
from .controllers import ProductDetailController, ProductListController

product_list = mvc_view(ProductListController)
product_detail = mvc_view(ProductDetailController)
