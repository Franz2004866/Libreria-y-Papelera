import { prisma } from "../config/db.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { CategoryModel } from "../models/category.model.js";
import { ProductModel } from "../models/product.model.js";

function serializeProduct(product) {
  const prices = product.variants.map((v) => Number(v.price));
  const available = product.active && product.variants.some((v) => v.active && v.stock > 0);
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    imageUrl: product.imageUrl,
    active: product.active,
    featured: product.featured,
    category: product.category,
    displayPrice: prices.length > 0 ? Math.min(...prices).toFixed(2) : null,
    available,
    variants: product.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      name: v.name,
      attributes: v.attributes,
      price: Number(v.price).toFixed(2),
      stock: v.stock,
      active: v.active,
      available: product.active && v.active && v.stock > 0,
    })),
    createdAt: product.createdAt,
  };
}

export const CatalogService = {
  async listPublic({ q, categoryId, minPrice, maxPrice, page, pageSize }) {
    const [categories, paginated] = await Promise.all([
      CategoryModel.listActive(),
      ProductModel.listPublic({ q, categoryId, minPrice, maxPrice, page, pageSize }),
    ]);

    return {
      categories,
      products: paginated.items.map(serializeProduct),
      pagination: {
        total: paginated.total,
        page: paginated.page,
        pageSize: paginated.pageSize,
        totalPages: paginated.totalPages,
      },
    };
  },

  async getPublicProduct(id) {
    const product = await ProductModel.findPublicById(id);
    if (!product) {
      throw new AppError("Producto no encontrado.", 404);
    }
    return serializeProduct(product);
  },

  async quoteCart(items, deliveryType = "HOME") {
    if (!Array.isArray(items) || items.length === 0) {
      return {
        items: [],
        subtotal: "0.00",
        tax: "0.00",
        shippingCost: "0.00",
        total: "0.00",
        taxRate: env.orderTaxRate,
      };
    }

    const variantIds = [...new Set(items.map((item) => Number(item.variantId)).filter(Boolean))];
    const variants = await prisma.productVariant.findMany({
      where: {
        id: { in: variantIds },
        active: true,
        product: { active: true, category: { active: true } },
      },
      include: { product: { select: { id: true, name: true, imageUrl: true } } },
    });

    const variantMap = new Map(variants.map((v) => [v.id, v]));
    const quotedItems = [];
    let subtotalNum = 0;

    for (const rawItem of items) {
      const variant = variantMap.get(Number(rawItem.variantId));
      const requestedQty = Math.max(0, Math.floor(Number(rawItem.quantity || 0)));
      if (!variant || requestedQty <= 0) continue;

      const acceptedQty = Math.min(requestedQty, variant.stock);
      const unitPrice = Number(variant.price);
      const lineSubtotal = unitPrice * acceptedQty;
      subtotalNum += lineSubtotal;

      quotedItems.push({
        variantId: variant.id,
        productId: variant.product.id,
        productName: variant.product.name,
        variantName: variant.name,
        sku: variant.sku,
        imageUrl: variant.imageUrl,
        unitPrice: unitPrice.toFixed(2),
        stock: variant.stock,
        requestedQuantity: requestedQty,
        quantity: acceptedQty,
        adjustedForStock: acceptedQty !== requestedQty,
        subtotal: lineSubtotal.toFixed(2),
      });
    }

    const taxNum = Math.round(subtotalNum * env.orderTaxRate * 100) / 100;
    const shippingNum = quotedItems.length > 0 && deliveryType === "HOME" ? env.orderShippingCost : 0;
    const totalNum = Math.round((subtotalNum + taxNum + shippingNum) * 100) / 100;

    return {
      items: quotedItems,
      subtotal: subtotalNum.toFixed(2),
      tax: taxNum.toFixed(2),
      shippingCost: shippingNum.toFixed(2),
      total: totalNum.toFixed(2),
      taxRate: env.orderTaxRate,
      configuredShippingCost: env.orderShippingCost.toFixed(2),
    };
  },

  // --- Admin ---
  listAdminCategories() {
    return CategoryModel.listAll();
  },

  createCategory(data) {
    return CategoryModel.create({
      name: data.name.trim(),
      description: (data.description || "").trim(),
      active: data.active ?? true,
    });
  },

  async updateCategory(id, data) {
    const existing = await CategoryModel.findById(id);
    if (!existing) throw new AppError("Categoría no encontrada.", 404);
    return CategoryModel.update(id, {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.description !== undefined ? { description: data.description.trim() } : {}),
      ...(data.active !== undefined ? { active: data.active } : {}),
    });
  },

  listAdminProducts() {
    return ProductModel.listAdmin();
  },

  async createProduct(data) {
    const category = await CategoryModel.findById(data.categoryId);
    if (!category) throw new AppError("La categoría seleccionada no existe.", 404);

    return ProductModel.create({
      categoryId: data.categoryId,
      name: data.name.trim(),
      description: (data.description || "").trim(),
      imageUrl: data.imageUrl || null,
      active: data.active ?? true,
      featured: data.featured ?? false,
    });
  },

  async updateProduct(id, data) {
    const existing = await ProductModel.findById(id);
    if (!existing) throw new AppError("Producto no encontrado.", 404);

    if (data.categoryId !== undefined) {
      const category = await CategoryModel.findById(data.categoryId);
      if (!category) throw new AppError("La categoría seleccionada no existe.", 404);
    }

    return ProductModel.update(id, {
      ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.description !== undefined ? { description: data.description.trim() } : {}),
      ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
      ...(data.active !== undefined ? { active: data.active } : {}),
      ...(data.featured !== undefined ? { featured: data.featured } : {}),
    });
  },

  async createVariant(productId, data) {
    const product = await ProductModel.findById(productId);
    if (!product) throw new AppError("Producto no encontrado.", 404);

    return ProductModel.createVariant({
      productId,
      sku: data.sku.trim().toUpperCase(),
      name: data.name.trim(),
      attributes: data.attributes || {},
      price: data.price,
      stock: data.stock ?? 0,
      active: data.active ?? true,
    });
  },

  async updateVariant(variantId, data) {
    const existing = await ProductModel.findVariantById(variantId);
    if (!existing) throw new AppError("Variante no encontrada.", 404);

    return ProductModel.updateVariant(variantId, {
      ...(data.sku !== undefined ? { sku: data.sku.trim().toUpperCase() } : {}),
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.attributes !== undefined ? { attributes: data.attributes } : {}),
      ...(data.price !== undefined ? { price: data.price } : {}),
      ...(data.active !== undefined ? { active: data.active } : {}),
    });
  },
};
