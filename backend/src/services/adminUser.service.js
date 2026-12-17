import { AppError } from "../utils/AppError.js";
import { UserModel } from "../models/user.model.js";

export const AdminUserService = {
  listUsers({ q, role, page, pageSize }) {
    return UserModel.listAll({ q, role, page, pageSize });
  },

  async updateUser({ actorUserId, targetUserId, role, isActive }) {
    const target = await UserModel.findSafeById(targetUserId);
    if (!target) {
      throw new AppError("Usuario no encontrado.", 404);
    }

    if (actorUserId === targetUserId) {
      if (role !== undefined && role !== "ADMIN") {
        throw new AppError("No puedes quitarte el rol de administrador a ti mismo.", 400);
      }
      if (isActive === false) {
        throw new AppError("No puedes desactivar tu propia cuenta.", 400);
      }
    }

    return UserModel.adminUpdate(targetUserId, {
      ...(role !== undefined ? { role } : {}),
      ...(isActive !== undefined ? { isActive } : {}),
    });
  },
};
