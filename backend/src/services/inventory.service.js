import { prisma } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { InventoryModel } from "../models/inventory.model.js";

export const InventoryService = {
  listMovements({ variantId, q, page, pageSize }) {
    return InventoryModel.listMovements({ variantId, q, page, pageSize });
  },

  async adjustStock({ variantId, userId, movementType, quantity, reason }) {
    if (quantity <= 0) {
      throw new AppError("La cantidad debe ser mayor a cero.", 400);
    }

    return prisma.$transaction(async (tx) => {
      const [locked] = await tx.$queryRaw`
        SELECT id, stock
        FROM product_variants
        WHERE id = ${variantId}
        FOR UPDATE
      `;

      if (!locked) {
        throw new AppError("Variante no encontrada.", 404);
      }

      const previousStock = locked.stock;
      let newStock = previousStock;

      if (movementType === "ENTRY") {
        newStock = previousStock + quantity;
      } else if (movementType === "EXIT") {
        if (previousStock < quantity) {
          throw new AppError("Stock insuficiente para registrar la salida.", 400);
        }
        newStock = previousStock - quantity;
      } else if (movementType === "ADJUSTMENT") {
        newStock = quantity;
      } else {
        throw new AppError("Tipo de movimiento inválido.", 400);
      }

      const updatedVariant = await tx.productVariant.update({
        where: { id: variantId },
        data: { stock: newStock },
      });

      const movement = await InventoryModel.createMovement(tx, {
        variantId,
        userId,
        movementType,
        quantity,
        previousStock,
        newStock,
        reason: (reason || "").trim(),
      });

      return { variant: updatedVariant, movement };
    });
  },
};
