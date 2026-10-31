export interface ApiProduct {
  id: number;
  inventory_id: number;
  category_id: number | null;
  name: string;
  sku: string;
  description: string | null;
  purchase_price: string | number;
  selling_price: string | number;
  stock_quantity: number;
  minimum_stock: number;
  updated_at: string | null;
}

export interface PaginatedProducts {
  data: ApiProduct[];
  meta: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface ApiCategory {
  id: number;
  name: string;
}

export interface ApiInventory {
  id: number;
  name: string;
  city: string;
}