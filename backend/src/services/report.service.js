import { prisma } from "../config/db.js";
import { buildCsv } from "../utils/csv.js";
import { ORDER_STATUS_LABELS } from "../utils/orderTransitions.js";
import { ProductModel } from "../models/product.model.js";

function buildDateFilter(start, end) {
  if (!start && !end) return undefined;
  const filter = {};
  if (start) {
    filter.gte = new Date(`${start}T00:00:00.000Z`);
  }
  if (end) {
    filter.lte = new Date(`${end}T23:59:59.999Z`);
  }
  return filter;
}

export const ReportService = {
  async getDashboard({ start, end }) {
    const createdAt = buildDateFilter(start, end);
    const orderWhere = createdAt ? { createdAt } : {};
    const validOrderWhere = {
      ...orderWhere,
      status: { not: "CANCELLED" },
    };

    const [totalOrders, pendingOrders, salesAggregate, lowStock, recentOrders, topProductsRaw] =
      await Promise.all([
        prisma.order.count({ where: orderWhere }),
        prisma.order.count({ where: { ...orderWhere, status: "PENDING" } }),
        prisma.order.aggregate({
          where: validOrderWhere,
          _sum: { total: true },
        }),
        ProductModel.findLowStock(5),
        prisma.order.findMany({
          where: orderWhere,
          include: { user: { select: { email: true, firstName: true, lastName: true } } },
          orderBy: { createdAt: "desc" },
          take: 10,
        }),
        // Corrige el bug de Django: excluye pedidos cancelados del ranking de más vendidos
        prisma.orderItem.groupBy({
          by: ["productSnapshot"],
          where: { order: validOrderWhere },
          _sum: { quantity: true },
          orderBy: { _sum: { quantity: "desc" } },
          take: 5,
        }),
      ]);

    return {
      totalOrders,
      pendingOrders,
      salesTotal: Number(salesAggregate._sum.total || 0).toFixed(2),
      lowStock: lowStock.map((v) => ({
        id: v.id,
        sku: v.sku,
        name: v.name,
        stock: v.stock,
        productName: v.product.name,
      })),
      recentOrders,
      topProducts: topProductsRaw.map((row) => ({
        productName: row.productSnapshot,
        totalQuantity: row._sum.quantity || 0,
      })),
    };
  },

  async exportSalesCsv({ start, end }) {
    const createdAt = buildDateFilter(start, end);
    const orders = await prisma.order.findMany({
      where: createdAt ? { createdAt } : {},
      include: { user: { select: { email: true } } },
      orderBy: { createdAt: "asc" },
    });

    const headers = ["Pedido", "Fecha", "Cliente", "Estado", "Subtotal", "Impuestos", "Envio", "Total"];
    const rows = orders.map((order) => [
      order.number,
      order.createdAt.toISOString(),
      order.user.email,
      ORDER_STATUS_LABELS[order.status] || order.status,
      Number(order.subtotal).toFixed(2),
      Number(order.tax).toFixed(2),
      Number(order.shippingCost).toFixed(2),
      Number(order.total).toFixed(2),
    ]);

    return buildCsv(headers, rows);
  },
};
