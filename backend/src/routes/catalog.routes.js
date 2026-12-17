import { Router } from "express";
import { CatalogController } from "../controllers/catalog.controller.js";
import { validate, validateIdParams } from "../middlewares/validate.js";
import { cartQuoteSchema } from "../validators/schemas.js";

const router = Router();

router.get("/products", CatalogController.list);
router.get("/products/:id", validateIdParams("id"), CatalogController.detail);
router.post("/cart/quote", validate(cartQuoteSchema), CatalogController.quoteCart);

export default router;
