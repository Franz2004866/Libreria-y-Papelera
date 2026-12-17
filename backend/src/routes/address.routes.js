import { Router } from "express";
import { AddressController } from "../controllers/address.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { validate, validateIdParams } from "../middlewares/validate.js";
import { addressCreateSchema } from "../validators/schemas.js";

const router = Router();

router.use(authenticate);
router.get("/", AddressController.list);
router.post("/", validate(addressCreateSchema), AddressController.create);
router.patch("/:id/primary", validateIdParams("id"), AddressController.setPrimary);
router.delete("/:id", validateIdParams("id"), AddressController.remove);

export default router;
