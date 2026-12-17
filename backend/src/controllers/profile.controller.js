import { AuthService } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const ProfileController = {
  show: asyncHandler(async (req, res) => {
    const user = await AuthService.getProfile(req.user.id);
    res.json({ user });
  }),

  update: asyncHandler(async (req, res) => {
    const user = await AuthService.updateProfile(req.user.id, req.body);
    res.json({ user, message: "Tu perfil fue actualizado." });
  }),

  changePassword: asyncHandler(async (req, res) => {
    await AuthService.changePassword(req.user.id, req.body);
    res.json({ message: "Tu contraseña fue actualizada correctamente." });
  }),
};
