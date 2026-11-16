import { apiGet, apiPost } from "./client";

export type Supplier = { id: number; name: string };
export type PurchaseRecord = {
  id: number;
  status: string;
  created_at: string;
  supplier: Supplier;
  items: {
    id: number;
    quantity: number;
    unit_price: string;
    product: { name: string; sku: string };
  }[];
};
export const getPurchases = () => apiGet<PurchaseRecord[]>("/purchases");
export const getSuppliers = () => apiGet<Supplier[]>("/suppliers");
export const createSupplier = (name: string) =>
  apiPost<Supplier>("/suppliers", { organization_id: 1, name });
export const createPurchase = (input: {
  supplier_id: number;
  items: { product_id: number; quantity: number; unit_price: number }[];
}) =>
  apiPost("/purchases", { ...input, organization_id: 1, status: "received" });
