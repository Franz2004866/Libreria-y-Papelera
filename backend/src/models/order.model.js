import { prisma } from "../config/db.js";

export const OrderModel = {
  listByUser(userId, { page = 1, pageSize = 10 } = {}) {
    const where = { userId };
    const skip = (page - 1) * pageSize;

    return Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: {
          items: true,
          payment: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
    ]).then(([total, items]) => ({
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    }));
  },

  findOwned(id, userId) {
    return prisma.order.findFirst({
      where: { id, userId },
      include: { items: true, payment: true, address: true },
    });
  },

  listForOperator({ status, page = 1, pageSize = 15 } = {}) {
    const where = status ? { status } : {};
    const skip = (page - 1) * pageSize;

    return Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
          items: true,
          payment: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
    ]).then(([total, items]) => ({
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)) ,
    }));
  },

  findByIdWithDetails(id) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
        items: true,
        payment: true,
      },
    });
  },
};
