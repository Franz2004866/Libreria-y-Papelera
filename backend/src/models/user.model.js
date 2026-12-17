import { prisma } from "../config/db.js";

const safeUserSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  termsAccepted: true,
  isActive: true,
  createdAt: true,
};

export const UserModel = {
  findByEmail(email) {
    return prisma.user.findUnique({ where: { email } });
  },

  findByIdWithPassword(id) {
    return prisma.user.findUnique({ where: { id } });
  },

  findSafeById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: safeUserSelect,
    });
  },

  create(data) {
    return prisma.user.create({
      data,
      select: safeUserSelect,
    });
  },

  updateProfile(id, data) {
    return prisma.user.update({
      where: { id },
      data,
      select: safeUserSelect,
    });
  },

  updatePassword(id, passwordHash) {
    return prisma.user.update({
      where: { id },
      data: { passwordHash },
      select: safeUserSelect,
    });
  },

  async listAll({ q, role, page = 1, pageSize = 20 } = {}) {
    const where = {
      ...(role ? { role } : {}),
      ...(q
        ? {
            OR: [
              { email: { contains: q, mode: "insensitive" } },
              { firstName: { contains: q, mode: "insensitive" } },
              { lastName: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const skip = (page - 1) * pageSize;

    const [total, items] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        select: {
          ...safeUserSelect,
          _count: { select: { orders: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
      }),
    ]);

    return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  },

  adminUpdate(id, data) {
    return prisma.user.update({
      where: { id },
      data,
      select: {
        ...safeUserSelect,
        _count: { select: { orders: true } },
      },
    });
  },
};
