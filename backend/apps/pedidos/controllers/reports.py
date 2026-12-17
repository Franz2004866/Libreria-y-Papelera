import csv
import io
from datetime import date, datetime, time
from decimal import Decimal

from django.db.models import Sum
from django.http import HttpResponse
from django.utils import timezone

from backend.apps.catalogo.models import ProductVariant
from backend.core.mvc import BaseController, ControllerResult
from ..models import Order, OrderItem


def parse_date(value):
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        return None


class AdminDashboardController(BaseController):
    def handle(self):
        start_value = self.request.GET.get("start", "")
        end_value = self.request.GET.get("end", "")
        start = parse_date(start_value)
        end = parse_date(end_value)
        start_dt = timezone.make_aware(datetime.combine(start, time.min)) if start else None
        end_dt = timezone.make_aware(datetime.combine(end, time.max)) if end else None

        orders = Order.objects.all()
        if start_dt:
            orders = orders.filter(created_at__gte=start_dt)
        if end_dt:
            orders = orders.filter(created_at__lte=end_dt)

        if self.request.GET.get("export") == "csv":
            output = io.StringIO()
            writer = csv.writer(output)
            writer.writerow(["Pedido", "Fecha", "Cliente", "Estado", "Subtotal", "Impuestos", "Envio", "Total"])
            for order in orders.select_related("user").order_by("created_at"):
                writer.writerow([
                    order.number, order.created_at.isoformat(), order.user.email,
                    order.get_status_display(), order.subtotal, order.tax,
                    order.shipping_cost, order.total,
                ])
            response = HttpResponse(output.getvalue(), content_type="text/csv; charset=utf-8")
            response["Content-Disposition"] = 'attachment; filename="reporte_ventas.csv"'
            return response

        items = OrderItem.objects.all()
        if start_dt:
            items = items.filter(order__created_at__gte=start_dt)
        if end_dt:
            items = items.filter(order__created_at__lte=end_dt)

        context = {
            "total_orders": orders.count(),
            "pending_orders": orders.filter(status=Order.Status.PENDING).count(),
            "sales_total": orders.exclude(status=Order.Status.CANCELLED).aggregate(total=Sum("total"))["total"] or Decimal("0.00"),
            "low_stock": ProductVariant.objects.filter(active=True, stock__lte=5).select_related("product").order_by("stock"),
            "recent_orders": orders.select_related("user").order_by("-created_at")[:10],
            "top_products": items.values("product_snapshot").annotate(total=Sum("quantity")).order_by("-total")[:5],
            "start": start_value,
            "end": end_value,
            "querystring": self.request.GET.urlencode(),
        }
        return ControllerResult(template="pedidos/admin_dashboard.html", context=context)
