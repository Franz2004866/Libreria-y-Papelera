import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";

test("Express app inicializa y responde /api/health", async () => {
  const app = createApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.deepEqual(body, { ok: true, service: "velvet-paper-api" });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("rutas protegidas exigen autenticación (401)", async () => {
  const app = createApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));

  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}/api/orders`);
    assert.equal(res.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
