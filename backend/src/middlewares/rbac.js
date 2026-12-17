import { AppError } from "../utils/AppError.js";

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("Debes iniciar sesión para continuar.", 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError("No tienes permisos para realizar esta acción.", 403));
    }
    return next();
  };
}
