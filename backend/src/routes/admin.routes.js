import { Router } from "express";
import { AdminCatalogController } from "../controllers/adminCatalog.controller.js";
import { AdminUserController } from "../controllers/adminUser.controller.js";
import { InventoryController } from "../controllers/inventory.controller.js";
import { ReportController } from "../controllers/report.controller.js";
import { authenticate } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/rbac.js";
import { uploadProductImage } from "../middlewares/upload.js";
import { validate, validateIdParams } from "../middlewares/validate.js";
import {
  adminUserUpdateSchema,
  categorySchema,
  inventoryAdjustSchema,
  productCreateSchema,
  productUpdateSchema,
  variantCreateSchema,
  variantUpdateSchema,
} from "../validators/schemas.js";

const router = Router();

router.use(authenticate, requireRole("ADMIN"));

// Reportes
router.get("/dashboard", ReportController.dashboard);
router.get("/dashboard/export", ReportController.exportCsv);

// Usuarios y roles
router.get("/users", AdminUserController.list);
router.patch("/users/:id", validateIdParams("id"), validate(adminUserUpdateSchema), AdminUserController.update);

// Categorías
router.get("/categories", AdminCatalogController.listCategories);
router.post("/categories", validate(categorySchema), AdminCatalogController.createCategory);
router.patch(
  "/categories/:id",
  validateIdParams("id"),
  validate(categorySchema.partial()),
  AdminCatalogController.updateCategory
);

// Productos y variantes
router.get("/products", AdminCatalogController.listProducts);
router.post(
  "/products",
  uploadProductImage.single("image"),
  validate(productCreateSchema),
  AdminCatalogController.createProduct
);
router.patch(
  "/products/:id",
  validateIdParams("id"),
  uploadProductImage.single("image"),
  validate(productUpdateSchema),
  AdminCatalogController.updateProduct
);
router.post(
  "/products/:id/variants",
  validateIdParams("id"),
  validate(variantCreateSchema),
  AdminCatalogController.createVariant
);
router.patch(
  "/variants/:variantId",
  validateIdParams("variantId"),
  validate(variantUpdateSchema),
  AdminCatalogController.updateVariant
);

// Inventario
router.get("/inventory/movements", InventoryController.listMovements);
router.post(
  "/inventory/variants/:variantId/adjust",
  validateIdParams("variantId"),
  validate(inventoryAdjustSchema),
  InventoryController.adjustStock
);

export default router;
