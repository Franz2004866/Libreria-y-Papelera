import { prisma } from "../config/db.js";

export const ProductModel = {
  async listPublic({ q, categoryId, minPrice, maxPrice, page = 1, pageSize = 12 }) {
    const variantFilter = { active: true };
    if (minPrice !== undefined || maxPrice !== undefined) {
      variantFilter.price = {};
      if (minPrice !== undefined) variantFilter.price.gte = minPrice;
      if (maxPrice !== undefined) variantFilter.price.lte = maxPrice;
    }

    const where = {
      active: true,
      category: { active: true }, // Corrige el bug de Django: categorías inactivas ocultas
      ...(categoryId ? { categoryId } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? { variants: { some: variantFilter } }
        : {}),
    };

    const skip = (page - 1) * pageSize;

    const [total, items] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true } },
          variants: {
            where: { active: true },
            orderBy: { price: "asc" },
          },
        },
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        skip,
        take: pageSize,
      }),
    ]);

    return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  },

  findPublicById(id) {
    return prisma.product.findFirst({
      where: { id, active: true, category: { active: true } },
      include: {
        category: { select: { id: true, name: true } },
        variants: {
          where: { active: true },
          orderBy: [{ price: "asc" }, { name: "asc" }],
        },
      },
    });
  },

  listAdmin() {
    return prisma.product.findMany({
      include: {
        category: { select: { id: true, name: true, active: true } },
        variants: { orderBy: { name: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  findById(id) {
    return prisma.product.findUnique({
      where: { id },
      include: { category: true, variants: true },
    });
  },

  create(data) {
    return prisma.product.create({
      data,
      include: { category: true, variants: true },
    });
  },

  update(id, data) {
    return prisma.product.update({
      where: { id },
      data,
      include: { category: true, variants: true },
    });
  },

  findVariantById(id) {
    return prisma.productVariant.findUnique({
      where: { id },
      include: { product: { include: { category: true } } },
    });
  },

  createVariant(data) {
    return prisma.productVariant.create({ data });
  },

  updateVariant(id, data) {
    return prisma.productVariant.update({ where: { id }, data });
  },

  findLowStock(threshold = 5) {
    return prisma.productVariant.findMany({
      where: {
        active: true,
        stock: { lte: threshold },
        product: { active: true, category: { active: true } },
      },
      include: { product: { select: { id: true, name: true } } },
      orderBy: { stock: "asc" },
    });
  },
};
