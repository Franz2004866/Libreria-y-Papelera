import crypto from "node:crypto";
import { prisma } from "../config/db.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { sendNotification } from "../utils/mailer.js";
import {
  ALLOWED_ORDER_TRANSITIONS,
  ORDER_STATUS_LABELS,
  canCustomerCancel,
  canTransitionOrder,
  canTransitionPayment,
} from "../utils/orderTransitions.js";
import { AddressModel } from "../models/address.model.js";
import { InventoryModel } from "../models/inventory.model.js";
import { OrderModel } from "../models/order.model.js";
import { PaymentModel } from "../models/payment.model.js";

function formatAddressSnapshot(address) {
  const parts = [
    address.alias,
    `${address.department}, ${address.city}`,
    address.zone ? `Zona ${address.zone}` : "",
    address.street,
    address.reference ? `Ref: ${address.reference}` : "",
    `Tel: ${address.phone}`,
  ].filter(Boolean);
  return parts.join(" · ");
}

async function restockOrderTx(tx, order, actorUserId) {
  for (const item of order.items) {
    const [locked] = await tx.$queryRaw`
      SELECT id, stock
      FROM product_variants
      WHERE id = ${item.variantId}
      FOR UPDATE
    `;
    if (!locked) continue;

    const previousStock = locked.stock;
    const newStock = previousStock + item.quantity;

    await tx.productVariant.update({
      where: { id: item.variantId },
      data: { stock: newStock },
    });

    await InventoryModel.createMovement(tx, {
      variantId: item.variantId,
      userId: actorUserId,
      movementType: "ENTRY",
      quantity: item.quantity,
      previousStock,
      newStock,
      reason: `Cancelación ${order.number}`,
    });
  }
}

export const OrderService = {
  listCustomerOrders(userId, pagination) {
    return OrderModel.listByUser(userId, pagination);
  },

  async getCustomerOrder(orderId, userId) {
    const order = await OrderModel.findOwned(orderId, userId);
    if (!order) throw new AppError("Pedido no encontrado.", 404);
    return order;
  },

  async listOperatorOrders({ status, page, pageSize }) {
    const paginated = await OrderModel.listForOperator({ status, page, pageSize });
    const items = paginated.items.map((order) => ({
      ...order,
      nextStatuses: (ALLOWED_ORDER_TRANSITIONS[order.status] || []).map((value) => ({
        value,
        label: ORDER_STATUS_LABELS[value],
      })),
    }));
    return { ...paginated, items };
  },

  async createOrder({ user, items, deliveryType, addressId, newAddress, paymentMethod, paymentReference, receiptUrl }) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new AppError("Tu carrito está vacío.", 400);
    }

    if (paymentMethod === "TRANSFER" && !paymentReference && !receiptUrl) {
      throw new AppError("Indica la referencia o adjunta el comprobante de transferencia.", 400);
    }

    if (deliveryType === "HOME" && !addressId && !newAddress) {
      throw new AppError("Para entrega a domicilio debes seleccionar o registrar una dirección.", 400);
    }

    const orderNumber = `VP-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

    const createdOrder = await prisma.$transaction(async (tx) => {
      // 1. Resolver dirección dentro de la transacción si es entrega a domicilio
      let resolvedAddress = null;
      if (deliveryType === "HOME") {
        if (addressId) {
          resolvedAddress = await tx.address.findFirst({
            where: { id: addressId, userId: user.id },
          });
          if (!resolvedAddress) {
            throw new AppError("La dirección seleccionada no es válida.", 400);
          }
        } else {
          const existingCount = await tx.address.count({ where: { userId: user.id } });
          const isPrimary = Boolean(newAddress.isPrimary) || existingCount === 0;
          if (isPrimary) {
            await AddressModel.clearPrimary(tx, user.id);
          }
          resolvedAddress = await AddressModel.create(tx, {
            userId: user.id,
            alias: newAddress.alias.trim(),
            department: newAddress.department.trim(),
            city: newAddress.city.trim(),
            zone: (newAddress.zone || "").trim(),
            street: newAddress.street.trim(),
            reference: (newAddress.reference || "").trim(),
            phone: newAddress.phone.trim(),
            isPrimary,
          });
        }
      }

      // 2. Fusionar cantidades por variantId y bloquear variantes (ordenado por id para evitar deadlocks)
      const mergedByVariant = new Map();
      for (const rawItem of items) {
        const variantId = Number(rawItem.variantId);
        const qty = Number(rawItem.quantity);
        if (!Number.isInteger(variantId) || variantId <= 0 || !Number.isInteger(qty) || qty <= 0) {
          throw new AppError("Todas las cantidades deben ser enteros mayores a cero.", 400);
        }
        mergedByVariant.set(variantId, (mergedByVariant.get(variantId) || 0) + qty);
      }

      const normalizedItems = [...mergedByVariant.entries()]
        .map(([variantId, quantity]) => ({ variantId, quantity }))
        .sort((a, b) => a.variantId - b.variantId);

      const lockedItems = [];
      let subtotalNum = 0;

      for (const reqItem of normalizedItems) {

        const [lockedVariant] = await tx.$queryRaw`
          SELECT pv.id, pv.sku, pv.name AS variant_name, pv.price, pv.stock, pv.active AS variant_active,
                 p.name AS product_name, p.active AS product_active, c.active AS category_active
          FROM product_variants pv
          INNER JOIN products p ON p.id = pv.product_id
          INNER JOIN categories c ON c.id = p.category_id
          WHERE pv.id = ${reqItem.variantId}
          FOR UPDATE OF pv
        `;

        if (
          !lockedVariant ||
          !lockedVariant.variant_active ||
          !lockedVariant.product_active ||
          !lockedVariant.category_active
        ) {
          throw new AppError("Uno de los productos del carrito ya no está disponible.", 400);
        }

        if (lockedVariant.stock < reqItem.quantity) {
          throw new AppError(
            `No hay stock suficiente para ${lockedVariant.product_name} (${lockedVariant.variant_name}). Disponible: ${lockedVariant.stock}.`,
            409
          );
        }

        const unitPrice = Number(lockedVariant.price);
        const lineSubtotal = Math.round(unitPrice * reqItem.quantity * 100) / 100;
        subtotalNum += lineSubtotal;

        lockedItems.push({
          variantId: lockedVariant.id,
          sku: lockedVariant.sku,
          productName: lockedVariant.product_name,
          variantName: lockedVariant.variant_name,
          previousStock: lockedVariant.stock,
          quantity: reqItem.quantity,
          unitPrice,
          lineSubtotal,
        });
      }

      const subtotal = Math.round(subtotalNum * 100) / 100;
      const tax = Math.round(subtotal * env.orderTaxRate * 100) / 100;
      const shippingCost = deliveryType === "HOME" ? env.orderShippingCost : 0;
      const total = Math.round((subtotal + tax + shippingCost) * 100) / 100;

      // 3. Crear orden
      const order = await tx.order.create({
        data: {
          userId: user.id,
          addressId: resolvedAddress?.id ?? null,
          number: orderNumber,
          deliveryType,
          status: "PENDING",
          addressSnapshot: resolvedAddress ? formatAddressSnapshot(resolvedAddress) : "Recojo en tienda",
          subtotal: subtotal.toFixed(2),
          tax: tax.toFixed(2),
          shippingCost: shippingCost.toFixed(2),
          total: total.toFixed(2),
        },
      });

      // 4. Descontar stock, crear OrderItems y registrar InventoryMovement
      for (const item of lockedItems) {
        const newStock = item.previousStock - item.quantity;

        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: newStock },
        });

        await tx.orderItem.create({
          data: {
            orderId: order.id,
            variantId: item.variantId,
            productSnapshot: item.productName,
            variantSnapshot: item.variantName,
            skuSnapshot: item.sku,
            quantity: item.quantity,
            unitPrice: item.unitPrice.toFixed(2),
            subtotal: item.lineSubtotal.toFixed(2),
          },
        });

        await InventoryModel.createMovement(tx, {
          variantId: item.variantId,
          userId: user.id,
          movementType: "EXIT",
          quantity: item.quantity,
          previousStock: item.previousStock,
          newStock,
          reason: `Pedido ${orderNumber}`,
        });
      }

      // 5. Registrar pago
      await tx.payment.create({
        data: {
          orderId: order.id,
          method: paymentMethod,
          status: paymentMethod === "TRANSFER" ? "REVIEW" : "PENDING",
          amount: total.toFixed(2),
          reference: (paymentReference || "").trim(),
          receiptUrl: receiptUrl || null,
        },
      });

      return tx.order.findUnique({
        where: { id: order.id },
        include: { items: true, payment: true },
      });
    });

    // Notificación FUERA de la transacción para no retener bloqueos en SQL
    await sendNotification({
      to: user.email,
      subject: `Pedido ${createdOrder.number} recibido - Velvet Paper`,
      text:
        `Hola ${user.firstName || user.email},\n\n` +
        `Tu pedido ${createdOrder.number} fue registrado por un total de Bs ${createdOrder.total}.\n` +
        `Puedes hacer seguimiento en la sección Mis pedidos.\n\nVelvet Paper`,
    });

    return createdOrder;
  },

  async cancelByCustomer({ orderId, user }) {
    const cancelled = await prisma.$transaction(async (tx) => {
      const [locked] = await tx.$queryRaw`
        SELECT id, status, user_id
        FROM orders
        WHERE id = ${orderId} AND user_id = ${user.id}
        FOR UPDATE
      `;

      if (!locked) {
        throw new AppError("Pedido no encontrado.", 404);
      }

      if (!canCustomerCancel(locked.status)) {
        throw new AppError("Este pedido ya no puede cancelarse porque está en proceso o finalizado.", 409);
      }

      const fullOrder = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true, payment: true },
      });

      await restockOrderTx(tx, fullOrder, user.id);

      const updated = await tx.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED" },
        include: { items: true, payment: true },
      });

      if (fullOrder.payment) {
        await tx.payment.update({
          where: { id: fullOrder.payment.id },
          data: { status: "REJECTED" },
        });
        updated.payment.status = "REJECTED";
      }

      return updated;
    });

    await sendNotification({
      to: user.email,
      subject: `Pedido ${cancelled.number} cancelado - Velvet Paper`,
      text: `Tu pedido ${cancelled.number} fue cancelado y el stock fue restituido.\n\nVelvet Paper`,
    });

    return cancelled;
  },

  async transitionByOperator({ orderId, operatorUser, nextStatus, trackingReference }) {
    const result = await prisma.$transaction(async (tx) => {
      const [locked] = await tx.$queryRaw`
        SELECT id, status
        FROM orders
        WHERE id = ${orderId}
        FOR UPDATE
      `;

      if (!locked) {
        throw new AppError("Pedido no encontrado.", 404);
      }

      if (!canTransitionOrder(locked.status, nextStatus)) {
        throw new AppError("Transición de estado no permitida.", 400);
      }

      const fullOrder = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
          payment: true,
          user: { select: { id: true, email: true, firstName: true } },
        },
      });

      if (nextStatus === "CANCELLED") {
        await restockOrderTx(tx, fullOrder, operatorUser.id);
        if (fullOrder.payment) {
          await tx.payment.update({
            where: { id: fullOrder.payment.id },
            data: { status: "REJECTED" },
          });
        }
      }

      const updated = await tx.order.update({
        where: { id: orderId },
        data: {
          status: nextStatus,
          ...(trackingReference !== undefined && trackingReference.trim()
            ? { trackingReference: trackingReference.trim() }
            : {}),
        },
        include: {
          items: true,
          payment: true,
          user: { select: { id: true, email: true, firstName: true } },
        },
      });

      return updated;
    });

    const label = ORDER_STATUS_LABELS[result.status] || result.status;
    await sendNotification({
      to: result.user.email,
      subject: `Pedido ${result.number}: ${label} - Velvet Paper`,
      text:
        `Hola ${result.user.firstName || result.user.email},\n\n` +
        `El estado de tu pedido ${result.number} cambió a: ${label}.` +
        (result.trackingReference ? `\nReferencia de envío: ${result.trackingReference}.` : "") +
        `\n\nVelvet Paper`,
    });

    return result;
  },

  async reviewPayment({ orderId, status }) {
    const payment = await PaymentModel.findByOrderId(orderId);
    if (!payment) {
      throw new AppError("Pago no encontrado para este pedido.", 404);
    }

    if (!canTransitionPayment(payment.status, status)) {
      throw new AppError("Transición de estado de pago no permitida.", 400);
    }

    const paidAt = status === "PAID" || status === "APPROVED" ? new Date() : null;
    const updated = await PaymentModel.update(payment.id, {
      status,
      ...(paidAt ? { paidAt } : {}),
    });

    await sendNotification({
      to: payment.order.user.email,
      subject: `Pago de pedido ${payment.order.number} actualizado - Velvet Paper`,
      text: `El estado del pago de tu pedido ${payment.order.number} ahora es: ${status}.\n\nVelvet Paper`,
    });

    return updated;
  },

  async getReceiptPath(orderId, user) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });
    if (!order || !order.payment?.receiptUrl) {
      throw new AppError("Comprobante no encontrado.", 404);
    }
    const isStaff = user.role === "OPERATOR" || user.role === "ADMIN";
    if (!isStaff && order.userId !== user.id) {
      throw new AppError("No tienes permisos para ver este comprobante.", 403);
    }
    return order.payment.receiptUrl;
  },
};
