
export type StockStatus = "In stock" | "Low stock" | "Out of stock";

export interface Product {
  id: number;
  name: string;
  description: string;
  sku: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  lastUpdated: string;
}
