export type Warehouse = { id: number; name: string; city: string };
export type Category = { id: number; name: string };
export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
export type Product = {
    id: number;
    inventory_id: number;
    category_id: number | null;
    name: string;
    description: string | null;
    purchase_price: string;
    selling_price: string;
    vat_rate?: number;
    stock_quantity: number;
    minimum_stock: number;
    inventory?: Warehouse;
    category?: Category | null;
};
export type ProductInput = {
    name: string;
    description: string;
    category_id: number | null;
    purchase_price: number;
    selling_price: number;
    vat_rate: number;
    minimum_stock: number;
    stock_quantity?: number;
};
export type Filters = {
    search: string;
    category_id: string;
    status: StockStatus | '';
    sort: 'updated_at' | 'name' | 'stock_quantity' | 'selling_price' | 'purchase_price';
    order: 'asc' | 'desc';
};
export type ProductPage = {
    data: Product[];
    meta: { page: number; limit: number; total: number; total_pages: number };
};
export type StockMovement = {
    id: number;
    type: 'purchase' | 'sale' | 'adjustment' | 'return';
    quantity: number;
    note: string | null;
    reference_id: string | null;
    created_at: string;
};

export type InventoryStats = {
    inventory_id: number;
    total_products: number;
    total_stock_value: number;
    low_stock_products: number;
    out_of_stock_products: number;
    category_count: number;
};

export type BulkProductChanges = {
    purchase_price?: number;
    selling_price?: number;
    category_id?: number | null;
    minimum_stock?: number;
};

export type BulkProductUpdateInput = {
    product_ids: number[];
    changes: BulkProductChanges;
};

export type BulkProductUpdateResult = {
    updated_count: number;
    product_ids: number[];
};
