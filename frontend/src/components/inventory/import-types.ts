export type ImportProductRow = {
    name: string;
    category: string;
    description: string;
    purchase_price: string;
    selling_price: string;
    vat_rate: number;
    stock_quantity: number;
    minimum_stock: number;
};

export type ImportPreviewRow = ImportProductRow & {
    rowNumber: number;
    categoryWillBeCreated: boolean;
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
