import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, "../../../.env");
const backendEnvPath = path.resolve(__dirname, "../../.env");

dotenv.config({ path: rootEnvPath });
dotenv.config({ path: backendEnvPath });

const isProd = process.env.NODE_ENV === "production";
const jwtSecret = process.env.JWT_SECRET || (!isProd ? "dev-velvet-paper-secret-key-change-me" : "");

if (!jwtSecret) {
  throw new Error("Falta configurar JWT_SECRET en las variables de entorno.");
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd,
  port: Number(process.env.PORT || 4000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "2h",
  orderTaxRate: Number(process.env.ORDER_TAX_RATE || 0),
  orderShippingCost: Number(process.env.ORDER_SHIPPING_COST || 15),
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    secure: String(process.env.SMTP_SECURE || "false").toLowerCase() === "true",
    from: process.env.DEFAULT_FROM_EMAIL || "noreply@velvetpaper.local",
  },
  uploadsDir: path.resolve(__dirname, "../../uploads"),
};
