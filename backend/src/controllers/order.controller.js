import fs from "node:fs";
import path from "node:path";
import { env } from "../config/env.js";
import { OrderService } from "../services/order.service.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const OrderController = {
  listMine: asyncHandler(async (req, res) => {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const data = await OrderService.listCustomerOrders(req.user.id, { page, pageSize: 10 });
    res.json(data);
  }),

  detailMine: asyncHandler(async (req, res) => {
    const order = await OrderService.getCustomerOrder(req.params.id, req.user.id);
    res.json({ order });
  }),

  create: asyncHandler(async (req, res) => {
    const receiptUrl = req.file ? `/uploads/receipts/${req.file.filename}` : null;

    const order = await OrderService.createOrder({
      user: req.user,
      items: req.body.items,
      deliveryType: req.body.deliveryType,
      addressId: req.body.addressId,
      newAddress: req.body.newAddress,
      paymentMethod: req.body.paymentMethod,
      paymentReference: req.body.paymentReference,
      receiptUrl,
    });

    res.status(201).json({ order });
  }),

  cancelMine: asyncHandler(async (req, res) => {
    const order = await OrderService.cancelByCustomer({
      orderId: req.params.id,
      user: req.user,
    });
    res.json({ order, message: "Pedido cancelado y stock restituido." });
  }),

  getReceipt: asyncHandler(async (req, res) => {
    const receiptUrl = await OrderService.getReceiptPath(req.params.id, req.user);
    const filename = path.basename(receiptUrl);
    const filePath = path.resolve(env.uploadsDir, "receipts", filename);
    if (!fs.existsSync(filePath)) {
      throw new AppError("El archivo de comprobante no está disponible.", 404);
    }
    res.sendFile(filePath);
  }),
};
