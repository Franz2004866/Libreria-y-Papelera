import { InventoryService } from "../services/inventory.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const InventoryController = {
  listMovements: asyncHandler(async (req, res) => {
    const variantId =
      req.query.variantId && /^\d+$/.test(String(req.query.variantId))
        ? Number(req.query.variantId)
        : undefined;
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const data = await InventoryService.listMovements({ variantId, q, page, pageSize: 15 });
    res.json(data);
  }),

  adjustStock: asyncHandler(async (req, res) => {
    const result = await InventoryService.adjustStock({
      variantId: req.params.variantId,
      userId: req.user.id,
      movementType: req.body.movementType,
      quantity: req.body.quantity,
      reason: req.body.reason,
    });
    res.status(201).json(result);
  }),
};
