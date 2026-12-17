import { CatalogService } from "../services/catalog.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function parsePositiveNumber(value) {
  if (value === undefined || value === "") return undefined;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export const CatalogController = {
  list: asyncHandler(async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const categoryId = req.query.category && /^\d+$/.test(String(req.query.category))
      ? Number(req.query.category)
      : undefined;
    const minPrice = parsePositiveNumber(req.query.minPrice);
    const maxPrice = parsePositiveNumber(req.query.maxPrice);
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const data = await CatalogService.listPublic({
      q,
      categoryId,
      minPrice,
      maxPrice,
      page,
      pageSize: 12,
    });
    res.json(data);
  }),

  detail: asyncHandler(async (req, res) => {
    const product = await CatalogService.getPublicProduct(req.params.id);
    res.json({ product });
  }),

  quoteCart: asyncHandler(async (req, res) => {
    const quote = await CatalogService.quoteCart(req.body.items, req.body.deliveryType);
    res.json(quote);
  }),
};
