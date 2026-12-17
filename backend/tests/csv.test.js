import assert from "node:assert/strict";
import test from "node:test";
import { buildCsv, sanitizeCsvCell } from "../src/utils/csv.js";

test("neutraliza inyección de fórmulas en CSV", () => {
  assert.equal(sanitizeCsvCell("=CMD()"), "\"'=CMD()\"");
  assert.equal(sanitizeCsvCell("+123"), "\"'+123\"");
  assert.equal(sanitizeCsvCell("-10"), "\"'-10\"");
  assert.equal(sanitizeCsvCell("@SUM(A1)"), "\"'@SUM(A1)\"");
  assert.equal(sanitizeCsvCell('Velvet "A5"'), '"Velvet ""A5"""');
});

test("genera CSV con BOM UTF-8 y filas escapadas", () => {
  const csv = buildCsv(["Pedido", "Cliente"], [["VP-1", "=HACK"]]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.ok(csv.includes('\"VP-1\",\"\'=HACK\"'));
});
