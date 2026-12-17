/**
 * Neutraliza fórmulas peligrosas (=, +, -, @, \t, \r) para prevenir CSV Formula Injection
 * al abrir exportaciones en Excel o LibreOffice Calc.
 */
export function sanitizeCsvCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function buildCsv(headers, rows) {
  const lines = [
    headers.map(sanitizeCsvCell).join(","),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}
