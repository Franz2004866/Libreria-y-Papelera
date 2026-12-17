import path from "node:path";
import { env } from "../config/env.js";
import { removeFileSafe } from "../middlewares/validate.js";
import { ProductModel } from "../models/product.model.js";
import { CatalogService } from "../services/catalog.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const AdminCatalogController = {
  listCategories: asyncHandler(async (_req, res) => {
    const categories = await CatalogService.listAdminCategories();
    res.json({ categories });
  }),

  createCategory: asyncHandler(async (req, res) => {
    const category = await CatalogService.createCategory(req.body);
    res.status(201).json({ category });
  }),

  updateCategory: asyncHandler(async (req, res) => {
    const category = await CatalogService.updateCategory(req.params.id, req.body);
    res.json({ category });
  }),

  listProducts: asyncHandler(async (_req, res) => {
    const products = await CatalogService.listAdminProducts();
    res.json({ products });
  }),

  createProduct: asyncHandler(async (req, res) => {
    const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : null;
    const product = await CatalogService.createProduct({ ...req.body, imageUrl });
    res.status(201).json({ product });
  }),

  updateProduct: asyncHandler(async (req, res) => {
    const existing = req.file ? await ProductModel.findById(req.params.id) : null;
    const imageUrl = req.file ? `/uploads/products/${req.file.filename}` : undefined;

    const product = await CatalogService.updateProduct(req.params.id, {
      ...req.body,
      ...(imageUrl !== undefined ? { imageUrl } : {}),
    });

    if (req.file && existing?.imageUrl) {
      const oldPath = path.resolve(env.uploadsDir, "products", path.basename(existing.imageUrl));
      await removeFileSafe(oldPath);
    }

    res.json({ product });
  }),

  createVariant: asyncHandler(async (req, res) => {
    const variant = await CatalogService.createVariant(req.params.id, req.body);
    res.status(201).json({ variant });
  }),

  updateVariant: asyncHandler(async (req, res) => {
    const variant = await CatalogService.updateVariant(req.params.variantId, req.body);
    res.json({ variant });
  }),
};
