import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { sendNotification } from "../utils/mailer.js";
import { signToken } from "../middlewares/auth.js";
import { UserModel } from "../models/user.model.js";

export function signResetToken(user) {
  return jwt.sign(
    { sub: user.id, purpose: "password_reset" },
    `${env.jwtSecret}:${user.passwordHash}`,
    { expiresIn: "30m" }
  );
}

export function verifyResetToken(token, user) {
  const payload = jwt.verify(token, `${env.jwtSecret}:${user.passwordHash}`);
  if (payload.purpose !== "password_reset" || Number(payload.sub) !== user.id) {
    throw new Error("Invalid reset token");
  }
  return payload;
}

export const AuthService = {
  async register({ email, password, firstName, lastName, acceptTerms }) {
    if (!acceptTerms) {
      throw new AppError("Debes aceptar los términos de venta y la política de privacidad.", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await UserModel.findByEmail(normalizedEmail);
    if (existing) {
      throw new AppError("Ya existe una cuenta registrada con ese correo.", 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.create({
      email: normalizedEmail,
      passwordHash,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      termsAccepted: true,
    });

    await sendNotification({
      to: user.email,
      subject: "Bienvenido a Velvet Paper",
      text: `Hola ${user.firstName || user.email},\n\nTu cuenta en Velvet Paper fue creada correctamente.\n\nVelvet Paper`,
    });

    return { user, token: signToken(user) };
  },

  async login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await UserModel.findByEmail(normalizedEmail);

    if (!user || !user.isActive) {
      throw new AppError("Correo o contraseña incorrectos.", 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError("Correo o contraseña incorrectos.", 401);
    }

    const safeUser = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      termsAccepted: user.termsAccepted,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };

    return { user: safeUser, token: signToken(user) };
  },

  async forgotPassword(email) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await UserModel.findByEmail(normalizedEmail);
    if (!user || !user.isActive) {
      return;
    }

    const token = signResetToken(user);
    const resetLink = `${env.frontendUrl}/restablecer?token=${encodeURIComponent(token)}`;

    await sendNotification({
      to: user.email,
      subject: "Recuperar contraseña - Velvet Paper",
      text:
        `Hola ${user.firstName || user.email},\n\n` +
        `Recibimos una solicitud para restablecer tu contraseña. Usa este enlace (válido por 30 minutos):\n\n` +
        `${resetLink}\n\nSi no solicitaste este cambio, ignora este mensaje.\n\nVelvet Paper`,
    });
  },

  async resetPassword({ token, password }) {
    const decoded = jwt.decode(token);
    const userId = Number(decoded?.sub);
    if (!userId) {
      throw new AppError("El enlace de recuperación no es válido o expiró.", 400);
    }

    const user = await UserModel.findByIdWithPassword(userId);
    if (!user || !user.isActive) {
      throw new AppError("El enlace de recuperación no es válido o expiró.", 400);
    }

    try {
      verifyResetToken(token, user);
    } catch {
      throw new AppError("El enlace de recuperación no es válido o expiró.", 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await UserModel.updatePassword(user.id, passwordHash);
  },

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await UserModel.findByIdWithPassword(userId);
    if (!user || !user.isActive) {
      throw new AppError("Usuario no encontrado.", 404);
    }

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new AppError("La contraseña actual no es correcta.", 400);
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await UserModel.updatePassword(user.id, passwordHash);
  },

  async getProfile(userId) {
    const user = await UserModel.findSafeById(userId);
    if (!user) throw new AppError("Usuario no encontrado.", 404);
    return user;
  },

  async updateProfile(userId, { firstName, lastName }) {
    return UserModel.updateProfile(userId, {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
  },
};
