import assert from "node:assert/strict";
import test from "node:test";
import { signResetToken, verifyResetToken } from "../src/services/auth.service.js";

test("signResetToken genera token verificable", () => {
  const user = { id: 42, passwordHash: "$2a$10$abcdefghijklmnopqrstuvwxyz123456" };
  const token = signResetToken(user);
  assert.ok(typeof token === "string" && token.length > 20);

  const payload = verifyResetToken(token, user);
  assert.equal(Number(payload.sub), 42);
  assert.equal(payload.purpose, "password_reset");
});

test("verifyResetToken falla si cambia la contraseña o el usuario", () => {
  const user = { id: 42, passwordHash: "$2a$10$oldHash12345678901234567890" };
  const token = signResetToken(user);

  const modifiedUser = { id: 42, passwordHash: "$2a$10$newHash99999999999999999999" };
  assert.throws(() => verifyResetToken(token, modifiedUser));
});
