import { prisma } from "../config/db.js";

export const CategoryModel = {
  listActive() {
    return prisma.category.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    });
  },

  listAll() {
    return prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });
  },

  findById(id) {
    return prisma.category.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.category.create({ data });
  },

  update(id, data) {
    return prisma.category.update({ where: { id }, data });
  },
};
