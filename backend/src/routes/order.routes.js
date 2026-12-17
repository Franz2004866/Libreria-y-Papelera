import { Router } from "express";
import { OrderController } from "../controllers/order.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { uploadReceipt } from "../middlewares/upload.js";
import { validate, validateIdParams } from "../middlewares/validate.js";
import { orderCreateSchema } from "../validators/schemas.js";

const router = Router();

router.use(authenticate);
router.get("/", OrderController.listMine);
router.post("/", uploadReceipt.single("receipt"), validate(orderCreateSchema), OrderController.create);
router.get("/:id", validateIdParams("id"), OrderController.detailMine);
router.get("/:id/receipt", validateIdParams("id"), OrderController.getReceipt);
router.post("/:id/cancel", validateIdParams("id"), OrderController.cancelMine);

export default router;
