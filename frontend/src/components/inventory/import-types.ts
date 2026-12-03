export type ImportProductRow = {
  name: string;
  category: string;
  purchase_price: string;
  selling_price: string;
  stock_quantity: number;
  minimum_stock: number;
};

export type ImportPreviewRow = ImportProductRow & {
  rowNumber: number;
  errors: string[];
};

export type ImportPreview = {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  canImport: boolean;
  rows: ImportPreviewRow[];
};

export type ImportResult = {
  importedCount: number;
  productIds: number[];
};
