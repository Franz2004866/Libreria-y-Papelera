import assert from "node:assert/strict";
import test from "node:test";
import {
  orderCreateSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  variantCreateSchema,
} from "../src/validators/schemas.js";

test("registerSchema rechaza si no se aceptan términos", () => {
  const result = registerSchema.safeParse({
    email: "cliente@test.com",
    password: "Password123!",
    firstName: "Juan",
    lastName: "Perez",
    acceptTerms: false,
  });
  assert.equal(result.success, false);
});

test("registerSchema acepta datos válidos", () => {
  const result = registerSchema.safeParse({
    email: "cliente@test.com",
    password: "Password123!",
    firstName: "Juan",
    lastName: "Perez",
    acceptTerms: true,
  });
  assert.equal(result.success, true);
});

test("orderCreateSchema valida campos requeridos y estructura", () => {
  const invalid = orderCreateSchema.safeParse({
    deliveryType: "INVALID",
    paymentMethod: "CRYPTO",
    items: [],
  });
  assert.equal(invalid.success, false);

  const valid = orderCreateSchema.safeParse({
    deliveryType: "HOME",
    paymentMethod: "TRANSFER",
    paymentReference: "TRF-1234",
    items: JSON.stringify([{ variantId: 1, quantity: 2 }]),
    addressId: 5,
  });
  assert.equal(valid.success, true);
  assert.equal(valid.data.items.length, 1);
  assert.equal(valid.data.items[0].quantity, 2);
});

test("variantCreateSchema no permite precios negativos", () => {
  const invalid = variantCreateSchema.safeParse({
    sku: "VP-TEST",
    name: "Variante",
    price: -10,
  });
  assert.equal(invalid.success, false);

  const valid = variantCreateSchema.safeParse({
    sku: "VP-TEST",
    name: "Variante",
    price: 15.5,
  });
  assert.equal(valid.success, true);
});

test("forgotPassword y resetPassword validan correctamente", () => {
  assert.equal(forgotPasswordSchema.safeParse({ email: "invalido" }).success, false);
  assert.equal(forgotPasswordSchema.safeParse({ email: "ok@test.com" }).success, true);

  assert.equal(resetPasswordSchema.safeParse({ token: "short", password: "123" }).success, false);
  assert.equal(resetPasswordSchema.safeParse({ token: "token-largo-valido-123", password: "PasswordValido123" }).success, true);
});
