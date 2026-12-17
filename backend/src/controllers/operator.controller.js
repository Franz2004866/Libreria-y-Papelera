import { OrderService } from "../services/order.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const OperatorController = {
  listOrders: asyncHandler(async (req, res) => {
    const status = typeof req.query.status === "string" ? req.query.status : "";
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const data = await OrderService.listOperatorOrders({ status: status || undefined, page, pageSize: 15 });
    res.json(data);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const order = await OrderService.transitionByOperator({
      orderId: req.params.id,
      operatorUser: req.user,
      nextStatus: req.body.status,
      trackingReference: req.body.trackingReference,
    });
    res.json({ order, message: "Estado del pedido actualizado y cliente notificado." });
  }),

  reviewPayment: asyncHandler(async (req, res) => {
    const payment = await OrderService.reviewPayment({
      orderId: req.params.id,
      status: req.body.status,
    });
    res.json({ payment, message: "Estado del pago actualizado." });
  }),
};
