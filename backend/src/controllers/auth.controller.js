import { clearAuthCookie, setAuthCookie } from "../middlewares/auth.js";
import { AuthService } from "../services/auth.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const AuthController = {
  register: asyncHandler(async (req, res) => {
    const { user, token } = await AuthService.register(req.body);
    setAuthCookie(res, token);
    res.status(201).json({ user });
  }),

  login: asyncHandler(async (req, res) => {
    const { user, token } = await AuthService.login(req.body);
    setAuthCookie(res, token);
    res.json({ user });
  }),

  logout: asyncHandler(async (_req, res) => {
    clearAuthCookie(res);
    res.json({ message: "Sesión cerrada correctamente." });
  }),

  me: asyncHandler(async (req, res) => {
    const user = await AuthService.getProfile(req.user.id);
    res.json({ user });
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    await AuthService.forgotPassword(req.body.email);
    res.json({
      message: "Si el correo está registrado, enviamos instrucciones para restablecer tu contraseña.",
    });
  }),

  resetPassword: asyncHandler(async (req, res) => {
    await AuthService.resetPassword(req.body);
    res.json({ message: "Tu contraseña ha sido restablecida. Ya puedes iniciar sesión." });
  }),
};
