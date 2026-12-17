import { AdminUserService } from "../services/adminUser.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const AdminUserController = {
  list: asyncHandler(async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const role = typeof req.query.role === "string" && req.query.role ? req.query.role : undefined;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const data = await AdminUserService.listUsers({ q, role, page, pageSize: 20 });
    res.json(data);
  }),

  update: asyncHandler(async (req, res) => {
    const user = await AdminUserService.updateUser({
      actorUserId: req.user.id,
      targetUserId: req.params.id,
      role: req.body.role,
      isActive: req.body.isActive,
    });
    res.json({ user, message: "Usuario actualizado." });
  }),
};
