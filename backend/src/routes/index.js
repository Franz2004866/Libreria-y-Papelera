import { Router } from "express";
import addressRoutes from "./address.routes.js";
import adminRoutes from "./admin.routes.js";
import authRoutes from "./auth.routes.js";
import catalogRoutes from "./catalog.routes.js";
import operatorRoutes from "./operator.routes.js";
import orderRoutes from "./order.routes.js";
import profileRoutes from "./profile.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ ok: true, service: "velvet-paper-api" });
});

router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);
router.use("/addresses", addressRoutes);
router.use("/catalog", catalogRoutes);
router.use("/orders", orderRoutes);
router.use("/operator", operatorRoutes);
router.use("/admin", adminRoutes);

export default router;
