import type { ImportProductRow } from "@/components/inventory/import-types";

export const importColumns = [
  "name",
  "category",
  "purchase_price",
  "selling_price",
  "stock_quantity",
  "minimum_stock",
] as const;

// Read comma-separated CSV, including quoted commas, newlines and doubled quotes.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  let closedQuote = false;
  function endCell() {
    row.push(cell);
    if (row.length > importColumns.length)
      throw new Error("CSV must have exactly six columns.");
    cell = "";
    closedQuote = false;
  }
  function endRow() {
    endCell();
    if (row.length !== 1 || row[0] !== "") rows.push(row);
    if (rows.length > 501)
      throw new Error("Import between 1 and 500 products.");
    row = [];
  }
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          closedQuote = true;
        }
      } else cell += char;
      continue;
    }
    if (char === ",") {
      endCell();
      continue;
    }
    if (char === "\r" || char === "\n") {
      endRow();
      if (char === "\r" && text[i + 1] === "\n") i++;
      continue;
    }
    if (closedQuote)
      throw new Error("Invalid CSV: unexpected text after a quoted field.");
    if (char === '"') {
      if (cell !== "")
        throw new Error("Invalid CSV: quote inside an unquoted field.");
      quoted = true;
    } else cell += char;
  }
  if (quoted) throw new Error("Invalid CSV: unclosed quoted field.");
  if (row.length || cell !== "" || closedQuote) endRow();
  return rows;
}

export function parseProductsText(
  text: string,
  format: "json" | "csv",
): ImportProductRow[] {
  if (new TextEncoder().encode(text).length > 2 * 1024 * 1024) {
    throw new Error("File must not exceed 2 MB.");
  }
  text = text.replace(/^\uFEFF/, "");
  let data: unknown;
  if (format === "json") {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Invalid JSON file.");
    }
  } else {
    const [headers, ...rows] = parseCsv(text);
    if (
      !headers ||
      headers.length !== importColumns.length ||
      new Set(headers).size !== importColumns.length ||
      !importColumns.every((column) => headers.includes(column))
    ) {
      throw new Error(`CSV headers must be: ${importColumns.join(", ")}.`);
    }
    data = rows.map((cells, index) => {
      if (cells.length !== headers.length)
        throw new Error(`Row ${index + 1}: expected six columns.`);
      const row: Record<string, unknown> = Object.fromEntries(
        headers.map((header, i) => [header, cells[i]]),
      );
      for (const key of ["stock_quantity", "minimum_stock"]) {
        const value = String(row[key]).trim();
        if (!/^\d+$/.test(value))
          throw new Error(`Row ${index + 1}: invalid stock quantity.`);
        row[key] = Number(value);
      }
      return row;
    });
  }
  return validateRows(data);
}

export async function parseProductsFile(
  file: File,
): Promise<ImportProductRow[]> {
  if (file.size > 2 * 1024 * 1024)
    throw new Error("File must not exceed 2 MB.");
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension !== "json" && extension !== "csv")
    throw new Error("Choose a JSON or CSV file.");
  return parseProductsText(await file.text(), extension);
}

export async function parseProductsJson(
  file: File,
): Promise<ImportProductRow[]> {
  if (file.size > 2 * 1024 * 1024)
    throw new Error("File must not exceed 2 MB.");
  return parseProductsText(await file.text(), "json");
}

function validateRows(data: unknown): ImportProductRow[] {
  if (!Array.isArray(data)) {
    throw new Error("The file must contain an array of products.");
  }

  if (data.length === 0 || data.length > 500) {
    throw new Error("Import between 1 and 500 products.");
  }

  return data.map((value: unknown, index: number) => {
    const rowNumber = index + 1;

    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new Error(`Row ${rowNumber}: expected a product object.`);
    }

    const row = value as Record<string, unknown>;

    if (
      typeof row.name !== "string" ||
      typeof row.category !== "string" ||
      typeof row.purchase_price !== "string" ||
      typeof row.selling_price !== "string" ||
      typeof row.stock_quantity !== "number" ||
      typeof row.minimum_stock !== "number"
    ) {
      throw new Error(`Row ${rowNumber}: missing fields or incorrect types.`);
    }

    const name = row.name.trim();
    const category = row.category.trim();
    const pricePattern = /^\d{1,8}(\.\d{1,2})?$/;

    if (!name || name.length > 100 || category.length > 100) {
      throw new Error(`Row ${rowNumber}: invalid name or category.`);
    }

    if (
      !pricePattern.test(row.purchase_price) ||
      !pricePattern.test(row.selling_price)
    ) {
      throw new Error(`Row ${rowNumber}: invalid price.`);
    }

    if (Number(row.selling_price) < 0.01) {
      throw new Error(`Row ${rowNumber}: selling price must be at least 0.01.`);
    }

    for (const quantity of [row.stock_quantity, row.minimum_stock]) {
      if (
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        quantity > 2147483647
      ) {
        throw new Error(`Row ${rowNumber}: invalid stock quantity.`);
      }
    }

    return {
      name,
      category,
      purchase_price: row.purchase_price,
      selling_price: row.selling_price,
      stock_quantity: row.stock_quantity,
      minimum_stock: row.minimum_stock,
    };
  });
}
