import type { ApiProduct, PaginatedProducts } from "../../types/api";
import type { ProductInput } from "../../types/product";
import { apiRequest } from "./client";

export const getProducts = async () => {
  const response = await apiRequest<PaginatedProducts | ApiProduct[]>("/product");
  return Array.isArray(response) ? response : response.data;
};

export const createProduct = (input: ProductInput) =>
  apiRequest<ApiProduct>("/product", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const updateProduct = (id: number, input: Partial<ProductInput>) =>
  apiRequest<ApiProduct>(`/product/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });

export const deleteProduct = (id: number) =>
  apiRequest<{ deleted: boolean; id: number }>(`/product/${id}`, {
    method: "DELETE",
  });

export interface BulkProductChanges {
  category_id?: number | null;
  name?: string;
  description?: string | null;
  purchase_price?: number;
  selling_price?: number;
  minimum_stock?: number;
}

export const bulkUpdateProducts = (
  organizationId: number,
  productIds: number[],
  changes: BulkProductChanges,
) =>
  apiRequest<{ updated_count: number; product_ids: number[] }>("/product/bulk", {
    method: "PATCH",
    body: JSON.stringify({
      organization_id: organizationId,
      product_ids: productIds,
      changes,
    }),
  });