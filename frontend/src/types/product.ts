
export type StockStatus = "In stock" | "Low stock" | "Out of stock";

export interface Product {
  id: number;
  inventoryId: number;
  categoryId: number | null;
  name: string;
  description: string | null;
  sku: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  lastUpdated: string | null;
}

export interface ProductInput {
  inventory_id: number;
  category_id?: number | null;
  name: string;
  sku: string;
  description?: string;
  purchase_price: number;
  selling_price: number;
  stock_quantity: number;
  minimum_stock: number;
}
