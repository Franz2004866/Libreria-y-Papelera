import { prisma } from "../config/db.js";

export const InventoryModel = {
  listMovements({ variantId, q, page = 1, pageSize = 20 }) {
    const where = {
      ...(variantId ? { variantId } : {}),
      ...(q
        ? {
            OR: [
              { reason: { contains: q, mode: "insensitive" } },
              { variant: { sku: { contains: q, mode: "insensitive" } } },
              { variant: { product: { name: { contains: q, mode: "insensitive" } } } },
            ],
          }
        : {}),
    };
    const skip = (page - 1) * pageSize;

    return Promise.all([
      prisma.inventoryMovement.count({ where }),
      prisma.inventoryMovement.findMany({
        where,
        include: {
          variant: {
            select: {
              id: true,
              sku: true,
              name: true,
              product: { select: { id: true, name: true } },
            },
          },
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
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

  createMovement(tx, data) {
    return tx.inventoryMovement.create({ data });
  },
};
