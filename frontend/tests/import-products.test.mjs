import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Exercise the actual browser parser without adding a test framework dependency.
const source = await readFile(
  new URL("../src/lib/import-products.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
});
const { parseProductsText, parseProductsFile, importColumns } = await import(
  `data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`
);
const row = {
  name: "Tea",
  category: "",
  description: "",
  vat_rate: 20,
  purchase_price: "10.00",
  selling_price: "15.50",
  stock_quantity: 3,
  minimum_stock: 1,
};
const json = (value) => parseProductsText(JSON.stringify(value), "json");
const csv = (value) => parseProductsText(value, "csv");
const header = importColumns.join(",");
const line = "Tea,,,10.00,15.50,20,3,1";

test("JSON trims names, handles BOM and returns only importable fields", () => {
  assert.deepEqual(
    parseProductsText(
      "\uFEFF" +
        JSON.stringify([{ ...row, name: " Tea ", organization_id: 99 }]),
      "json",
    ),
    [row],
  );
});
test("CSV handles export BOM, CRLF, quotes, commas, Unicode and embedded newlines", () => {
  const name = 'Thé, "mint"\nfresh';
  const text =
    "\uFEFF" +
    importColumns.map((c) => `"${c}"`).join(",") +
    '\r\n"Thé, ""mint""\nfresh","","","10.00","15.50","20","3","1"\r\n';
  assert.deepEqual(csv(text), [{ ...row, name }]);
});
test("CSV supports reordered headers and optional final newline", () => {
  assert.deepEqual(
    csv(
      "minimum_stock,stock_quantity,selling_price,purchase_price,category,name\n1,3,15.50,10.00,,Tea",
    ),
    [row],
  );
  assert.deepEqual(csv(`${header}\n${line}\n\n`), [row]);
});
test("CSV rejects missing/duplicate headers, broken quotes and wrong column counts", () => {
  for (const text of [
    `name,name,purchase_price,selling_price,stock_quantity,minimum_stock\n${line}`,
    `name,category\nTea,`,
    `${header}\nTea,,10.00`,
    `${header}\n"Tea,,10.00,15.50,3,1`,
    `${header}\n"Tea"x,,10.00,15.50,3,1`,
    `${header}\nTe"a,,10.00,15.50,3,1`,
    `${header}\n${line},extra`,
  ])
    assert.throws(() => csv(text));
});
test("CSV rejects empty, negative, fractional, exponent and overflowing stock", () => {
  for (const value of ["", "-1", "1.5", "1e3", "2147483648", "Infinity"])
    assert.throws(() => csv(`${header}\nTea,,,10.00,15.50,20,${value},1`));
});
test("JSON rejects invalid structures, types and money", () => {
  for (const value of [
    { rows: [row] },
    [],
    [null],
    [[]],
    [{ ...row, name: " " }],
    [{ ...row, name: "x".repeat(101) }],
    [{ ...row, purchase_price: 10 }],
    [{ ...row, selling_price: "1e3" }],
    [{ ...row, selling_price: "1.234" }],
    [{ ...row, stock_quantity: "3" }],
    [{ ...row, minimum_stock: -1 }],
  ])
    assert.throws(() => json(value));
  assert.throws(() => parseProductsText("{", "json"));
});
test("both formats enforce 500 products and size limit", () => {
  assert.equal(json(Array.from({ length: 500 }, () => row)).length, 500);
  assert.throws(() => json(Array.from({ length: 501 }, () => row)));
  assert.equal(
    csv(header + "\n" + Array(500).fill(line).join("\n")).length,
    500,
  );
  assert.throws(() => csv(header + "\n" + Array(501).fill(line).join("\n")));
  assert.throws(() =>
    parseProductsText(" ".repeat(2 * 1024 * 1024 + 1), "json"),
  );
});
test("file loader accepts JSON/CSV and rejects unsupported or oversized files", async () => {
  assert.deepEqual(
    await parseProductsFile(new File([JSON.stringify([row])], "products.JSON")),
    [row],
  );
  assert.deepEqual(
    await parseProductsFile(new File([header + "\n" + line], "products.csv")),
    [row],
  );
  await assert.rejects(parseProductsFile(new File([line], "products.xlsx")));
  await assert.rejects(
    parseProductsFile(
      new File([" ".repeat(2 * 1024 * 1024 + 1)], "products.json"),
    ),
  );
});
test("formula-safe exported text remains literal, with no evaluation or unescaping", () => {
  assert.equal(
    csv(`${header}\n'=SUM(A1),,,10.00,15.50,20,3,1`)[0].name,
    "'=SUM(A1)",
  );
});


test("legacy JSON and six-column CSV receive description and VAT defaults", () => {
  const { description, vat_rate, ...legacy } = row;
  assert.deepEqual(json([legacy]), [row]);
  assert.deepEqual(
    csv("name,category,purchase_price,selling_price,stock_quantity,minimum_stock\nTea,,10.00,15.50,3,1"),
    [row],
  );
});

test("category can be omitted from JSON and CSV", () => {
  const { category, description, vat_rate, ...minimal } = row;
  assert.deepEqual(json([minimal]), [row]);
  assert.deepEqual(
    csv("name,purchase_price,selling_price,stock_quantity,minimum_stock\nTea,10.00,15.50,3,1"),
    [row],
  );
});

test("all supported VAT rates including zero survive JSON and CSV parsing", () => {
  for (const vat_rate of [0, 7, 10, 14, 20]) {
    const expected = { ...row, description: 'Mint tea', vat_rate };
    assert.deepEqual(json([{ ...expected, description: ' Mint tea ' }]), [expected]);
    assert.deepEqual(csv(`${header}\nTea,,Mint tea,10.00,15.50,${vat_rate},3,1`), [expected]);
  }
});

test("export-shaped CSV preserves multiline quoted descriptions and VAT", () => {
  const expected = { ...row, description: 'Fresh, "mint"\nTea', vat_rate: 7 };
  const cells = importColumns.map((column) =>
    '"' + String(expected[column]).replaceAll('"', '""') + '"',
  );
  assert.deepEqual(csv('\uFEFF' + header + '\r\n' + cells.join(',') + '\r\n'), [expected]);
});

test("invalid optional JSON fields are rejected rather than silently defaulted", () => {
  for (const patch of [
    { category: null }, { category: 1 }, { description: null },
    { description: 5 }, { description: 'x'.repeat(2001) },
    { vat_rate: null }, { vat_rate: '7' }, { vat_rate: 15 },
    { vat_rate: -1 }, { vat_rate: 7.5 },
  ]) assert.throws(() => json([{ ...row, ...patch }]));
  assert.equal(json([{ ...row, description: 'x'.repeat(2000) }])[0].description.length, 2000);
});

test("CSV rejects empty or malformed VAT and unknown headers", () => {
  for (const vat of ['', '7.5', '-1', '1e1', '15', 'Infinity']) {
    assert.throws(() => csv(`${header}\nTea,,,10.00,15.50,${vat},3,1`));
  }
  assert.throws(() => csv('name,purchase_price,selling_price,stock_quantity,minimum_stock,unknown\nTea,10.00,15.50,3,1,x'));
});
