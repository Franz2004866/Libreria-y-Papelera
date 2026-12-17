import { z } from "zod";

const coerceBoolean = z.preprocess((val) => {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") return val.toLowerCase() === "true" || val === "1" || val === "on";
  return Boolean(val);
}, z.boolean());

const jsonField = (schema) =>
  z.preprocess((val) => {
    if (typeof val === "string") {
      if (!val.trim()) return undefined;
      try {
        return JSON.parse(val);
      } catch {
        return val;
      }
    }
    return val;
  }, schema);

export const registerSchema = z.object({
  email: z.string().email("Correo electrónico inválido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
  firstName: z.string().trim().min(1, "El nombre es obligatorio.").max(100),
  lastName: z.string().trim().min(1, "El apellido es obligatorio.").max(100),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Debes aceptar los términos de venta y la política de privacidad." }),
  }),
});

export const loginSchema = z.object({
  email: z.string().email("Correo electrónico inválido."),
  password: z.string().min(1, "La contraseña es obligatoria."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Correo electrónico inválido."),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Token de recuperación inválido."),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Ingresa tu contraseña actual."),
  newPassword: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres."),
});

export const profileUpdateSchema = z.object({
  firstName: z.string().trim().min(1, "El nombre es obligatorio.").max(100),
  lastName: z.string().trim().min(1, "El apellido es obligatorio.").max(100),
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(["CUSTOMER", "OPERATOR", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});

export const addressCreateSchema = z.object({
  alias: z.string().trim().min(1, "El alias es obligatorio.").max(80),
  department: z.string().trim().min(1, "El departamento es obligatorio.").max(80),
  city: z.string().trim().min(1, "La ciudad es obligatoria.").max(80),
  zone: z.string().trim().max(100).optional().default(""),
  street: z.string().trim().min(1, "La calle es obligatoria.").max(160),
  reference: z.string().trim().max(255).optional().default(""),
  phone: z.string().trim().min(6, "Teléfono inválido.").max(30),
  isPrimary: z.boolean().optional().default(false),
});

export const cartQuoteSchema = z.object({
  deliveryType: z.enum(["PICKUP", "HOME"]).optional().default("HOME"),
  items: z
    .array(
      z.object({
        variantId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().min(1),
      })
    )
    .default([]),
});

export const orderCreateSchema = z.object({
  deliveryType: z.enum(["PICKUP", "HOME"], {
    errorMap: () => ({ message: "Tipo de entrega inválido." }),
  }),
  paymentMethod: z.enum(["TRANSFER", "COD"], {
    errorMap: () => ({ message: "Método de pago inválido." }),
  }),
  addressId: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().int().positive().nullable()
  ),
  newAddress: jsonField(addressCreateSchema.optional()).optional(),
  paymentReference: z.string().trim().max(120).optional().default(""),
  items: jsonField(
    z
      .array(
        z.object({
          variantId: z.coerce.number().int().positive("Variante inválida."),
          quantity: z.coerce.number().int().min(1, "La cantidad debe ser mayor a cero."),
        })
      )
      .min(1, "Tu carrito está vacío.")
  ),
});

export const operatorStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "PREPARING", "READY", "SHIPPED", "DELIVERED", "CANCELLED"]),
  trackingReference: z.string().trim().max(120).optional().default(""),
});

export const paymentReviewSchema = z.object({
  status: z.enum(["REVIEW", "APPROVED", "PAID", "REJECTED"]),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "El nombre de la categoría es obligatorio.").max(100),
  description: z.string().trim().optional().default(""),
  active: z.boolean().optional().default(true),
});

export const variantCreateSchema = z.object({
  sku: z.string().trim().min(2, "El SKU es obligatorio.").max(50),
  name: z.string().trim().min(1, "El nombre de la variante es obligatorio.").max(120),
  price: z.coerce.number().min(0, "El precio no puede ser negativo."),
  stock: z.coerce.number().int().min(0, "El stock no puede ser negativo.").default(0),
  attributes: z.record(z.any()).optional().default({}),
  active: z.boolean().optional().default(true),
});

export const variantUpdateSchema = variantCreateSchema.partial();

export const inventoryAdjustSchema = z.object({
  movementType: z.enum(["ENTRY", "EXIT", "ADJUSTMENT"]),
  quantity: z.coerce.number().int().positive("La cantidad debe ser mayor a cero."),
  reason: z.string().trim().max(255).optional().default(""),
});

export const productCreateSchema = z.object({
  categoryId: z.coerce.number().int().positive("Categoría inválida."),
  name: z.string().trim().min(2, "El nombre del producto es obligatorio.").max(180),
  description: z.string().trim().optional().default(""),
  active: coerceBoolean.optional().default(true),
  featured: coerceBoolean.optional().default(false),
});

export const productUpdateSchema = productCreateSchema.partial();
