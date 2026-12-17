import fs from "node:fs/promises";
import { AppError } from "../utils/AppError.js";

export function validate(schema, source = "body") {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[source]);
    if (!parsed.success) {
      const firstMessage = parsed.error.issues[0]?.message || "Datos inválidos.";
      return next(new AppError(firstMessage, 400, parsed.error.flatten().fieldErrors));
    }
    req[source] = parsed.data;
    return next();
  };
}

export function validateIdParams(...paramNames) {
  return (req, _res, next) => {
    for (const name of paramNames) {
      const raw = req.params[name];
      if (!/^\d+$/.test(String(raw)) || Number(raw) <= 0) {
        return next(new AppError("Identificador inválido.", 400));
      }
      req.params[name] = Number(raw);
    }
    return next();
  };
}

export async function removeFileSafe(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    // Ignorar si ya no existe
  }
}
