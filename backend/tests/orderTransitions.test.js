import assert from "node:assert/strict";
import test from "node:test";
import {
  canCustomerCancel,
  canTransitionOrder,
  canTransitionPayment,
} from "../src/utils/orderTransitions.js";

test("permite transiciones válidas de pedido", () => {
  assert.equal(canTransitionOrder("PENDING", "CONFIRMED"), true);
  assert.equal(canTransitionOrder("CONFIRMED", "PREPARING"), true);
  assert.equal(canTransitionOrder("PREPARING", "READY"), true);
  assert.equal(canTransitionOrder("READY", "SHIPPED"), true);
  assert.equal(canTransitionOrder("SHIPPED", "DELIVERED"), true);
});

test("rechaza saltos inválidos o cambios desde estado terminal", () => {
  assert.equal(canTransitionOrder("PENDING", "DELIVERED"), false);
  assert.equal(canTransitionOrder("DELIVERED", "CANCELLED"), false);
  assert.equal(canTransitionOrder("CANCELLED", "CONFIRMED"), false);
});

test("cliente solo cancela en PENDING o CONFIRMED", () => {
  assert.equal(canCustomerCancel("PENDING"), true);
  assert.equal(canCustomerCancel("CONFIRMED"), true);
  assert.equal(canCustomerCancel("PREPARING"), false);
  assert.equal(canCustomerCancel("SHIPPED"), false);
});

test("transiciones de pago controladas", () => {
  assert.equal(canTransitionPayment("REVIEW", "APPROVED"), true);
  assert.equal(canTransitionPayment("REVIEW", "REJECTED"), true);
  assert.equal(canTransitionPayment("PAID", "REJECTED"), false);
});
