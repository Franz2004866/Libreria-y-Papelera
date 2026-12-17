import { Router } from "express";
import { ProfileController } from "../controllers/profile.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { changePasswordSchema, profileUpdateSchema } from "../validators/schemas.js";

const router = Router();

router.use(authenticate);
router.get("/", ProfileController.show);
router.patch("/", validate(profileUpdateSchema), ProfileController.update);
router.patch("/password", validate(changePasswordSchema), ProfileController.changePassword);

export default router;
