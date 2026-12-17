import { Router } from "express";
import { OperatorController } from "../controllers/operator.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/rbac.js";
import { validate, validateIdParams } from "../middlewares/validate.js";
import { operatorStatusSchema, paymentReviewSchema } from "../validators/schemas.js";

const router = Router();

router.use(authenticate, requireRole("OPERATOR", "ADMIN"));
router.get("/orders", OperatorController.listOrders);
router.patch(
  "/orders/:id/status",
  validateIdParams("id"),
  validate(operatorStatusSchema),
  OperatorController.updateStatus
);
router.patch(
  "/orders/:id/payment",
  validateIdParams("id"),
  validate(paymentReviewSchema),
  OperatorController.reviewPayment
);

export default router;
