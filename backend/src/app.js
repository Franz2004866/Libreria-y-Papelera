import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import apiRoutes from "./routes/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // Solo las imágenes públicas de productos se exponen estáticamente;
  // los comprobantes de pago se entregan mediante /api/orders/:id/receipt con RBAC.
  const productsUploadDir = path.join(env.uploadsDir, "products");
  fs.mkdirSync(productsUploadDir, { recursive: true });
  app.use("/uploads/products", express.static(productsUploadDir));

  app.use("/api", apiRoutes);

  if (env.isProd) {
    const distDir = path.resolve(__dirname, "../../..", "frontend", "dist");
    if (fs.existsSync(path.join(distDir, "index.html"))) {
      app.use(express.static(distDir));
      app.get("*", (req, res, next) => {
        if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
          return next();
        }
        return res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
