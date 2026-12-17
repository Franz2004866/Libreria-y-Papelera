import multer from "multer";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";
import { removeFileSafe } from "./validate.js";

export function notFoundHandler(_req, _res, next) {
  next(new AppError("Recurso no encontrado.", 404));
}

export async function errorHandler(err, req, res, _next) {
  if (req.file?.path) {
    await removeFileSafe(req.file.path);
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "El archivo supera el límite permitido de 5 MB."
        : "Error al procesar el archivo adjunto.";
    return res.status(400).json({ error: message });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.code === "P2002") {
    return res.status(409).json({ error: "Ya existe un registro con ese valor único." });
  }
  if (err?.code === "P2003") {
    return res.status(409).json({ error: "No se puede completar la operación por referencias activas." });
  }
  if (err?.code === "P2025") {
    return res.status(404).json({ error: "El registro solicitado no existe." });
  }

  if (!env.isProd) {
    console.error("Unhandled error:", err);
  }

  return res.status(500).json({
    error: "Error interno del servidor.",
  });
}
