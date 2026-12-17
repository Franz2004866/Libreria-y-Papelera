import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function createUploader({ subfolder, allowedMimeTypes, allowedExtensions, errorMessage }) {
  const targetDir = path.join(env.uploadsDir, subfolder);

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      fs.mkdirSync(targetDir, { recursive: true });
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  });

  const fileFilter = (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedMimeTypes.has(file.mimetype) || !allowedExtensions.has(ext)) {
      return cb(new AppError(errorMessage, 400));
    }
    return cb(null, true);
  };

  return multer({
    storage,
    fileFilter,
    limits: { fileSize: MAX_FILE_SIZE },
  });
}

export const uploadReceipt = createUploader({
  subfolder: "receipts",
  allowedMimeTypes: new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  allowedExtensions: new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]),
  errorMessage: "El comprobante debe ser una imagen (JPG, PNG, WebP) o PDF de máximo 5 MB.",
});

export const uploadProductImage = createUploader({
  subfolder: "products",
  allowedMimeTypes: new Set(["image/jpeg", "image/png", "image/webp"]),
  allowedExtensions: new Set([".jpg", ".jpeg", ".png", ".webp"]),
  errorMessage: "La imagen del producto debe ser JPG, PNG o WebP de máximo 5 MB.",
});
