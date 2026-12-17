import { prisma } from "../config/db.js";

export const PaymentModel = {
  findByOrderId(orderId) {
    return prisma.payment.findUnique({
      where: { orderId },
      include: { order: { include: { user: true } } },
    });
  },

  update(id, data) {
    return prisma.payment.update({ where: { id }, data });
  },
};
