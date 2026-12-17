import { prisma } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { AddressModel } from "../models/address.model.js";

export const AddressService = {
  listForUser(userId) {
    return AddressModel.listByUser(userId);
  },

  async createForUser(userId, payload) {
    return prisma.$transaction(async (tx) => {
      const existingCount = await tx.address.count({ where: { userId } });
      const shouldBePrimary = Boolean(payload.isPrimary) || existingCount === 0;

      if (shouldBePrimary) {
        await AddressModel.clearPrimary(tx, userId);
      }

      return AddressModel.create(tx, {
        userId,
        alias: payload.alias.trim(),
        department: payload.department.trim(),
        city: payload.city.trim(),
        zone: (payload.zone || "").trim(),
        street: payload.street.trim(),
        reference: (payload.reference || "").trim(),
        phone: payload.phone.trim(),
        isPrimary: shouldBePrimary,
      });
    });
  },

  async setPrimary(userId, addressId) {
    const address = await AddressModel.findOwned(addressId, userId);
    if (!address) {
      throw new AppError("Dirección no encontrada.", 404);
    }

    return prisma.$transaction(async (tx) => {
      await AddressModel.clearPrimary(tx, userId);
      return AddressModel.update(tx, addressId, { isPrimary: true });
    });
  },

  async removeForUser(userId, addressId) {
    const address = await AddressModel.findOwned(addressId, userId);
    if (!address) {
      throw new AppError("Dirección no encontrada.", 404);
    }
    await AddressModel.remove(addressId);
  },
};
