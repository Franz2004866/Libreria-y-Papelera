import { prisma } from "../config/db.js";

export const AddressModel = {
  listByUser(userId) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
    });
  },

  findOwned(id, userId) {
    return prisma.address.findFirst({ where: { id, userId } });
  },

  clearPrimary(tx, userId) {
    return tx.address.updateMany({
      where: { userId, isPrimary: true },
      data: { isPrimary: false },
    });
  },

  create(tx, data) {
    return tx.address.create({ data });
  },

  update(tx, id, data) {
    return tx.address.update({ where: { id }, data });
  },

  remove(id) {
    return prisma.address.delete({ where: { id } });
  },
};
