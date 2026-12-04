import { apiGet, apiPost, apiPatch } from './client';

export type Purchase = {
  id: string;
  dbId: number;
  supplier: string;
  product: string;
  initials: string;
  date: string;
  items: number;
  total: number;
  currency: string;
  status: "Paid" | "Pending" | "Partial";
};

export type PurchaseStat = {
  title: string;
  value: number;
  currency?: string;
  tone: "indigo" | "amber" | "green" | "sky" | "red" | "emerald";
  foot: string;
  icon?: React.ReactNode;
};

export type TopSupplier = {
  name: string;
  value: string;
  pct: number;
};

export type ChartData = {
  months: string[];
  sales: number[];
  purchases: number[];
};

export type PurchaseQuery = {
  status?: string;
  supplier?: string;
  search?: string;
  page?: number;
  pageSize?: number;
};

export type CreateSupplierInput = {
  name: string;
  phone?: string;
  email?: string;
};

export type CreatePurchaseInput = {
  supplier: string;
  product: string;
  items: number;
  total: number;
  status?: string;
  dueDate?: string;
};

export type UpdateStatusInput = {
  status: string;
};

export async function getPurchases(query: PurchaseQuery = {}): Promise<{
  purchases: Purchase[];
  totalPurchases: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}> {
  const params = new URLSearchParams();
  if (query.status) params.set('status', query.status);
  if (query.supplier) params.set('supplier', query.supplier);
  if (query.search) params.set('search', query.search);
  if (query.page) params.set('page', query.page.toString());
  if (query.pageSize) params.set('pageSize', query.pageSize.toString());

  const response = await apiGet<{
    purchases: Purchase[];
    totalPurchases: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  }>(`/purchases?${params.toString()}`);

  return response;
}

export async function getPurchaseStats(): Promise<PurchaseStat[]> {
  return apiGet<PurchaseStat[]>('/purchases/stats');
}

export async function getPurchaseChart(): Promise<ChartData> {
  return apiGet<ChartData>('/purchases/chart');
}

export async function getTopSuppliers(): Promise<TopSupplier[]> {
  return apiGet<TopSupplier[]>('/purchases/top-suppliers');
}

export async function getSuppliers(): Promise<string[]> {
  return apiGet<string[]>('/purchases/suppliers');
}

export async function addSupplier(input: CreateSupplierInput): Promise<{
  message: string;
  supplier: { id: number; name: string };
}> {
  return apiPost('/purchases/suppliers', input);
}

export async function createPurchase(input: CreatePurchaseInput): Promise<{
  id: string;
  dbId: number;
  supplier: string;
  initials: string;
  date: string;
  items: number;
  total: number;
  status: string;
  message: string;
}> {
  return apiPost('/purchases', input);
}

export async function updatePurchaseStatus(
  id: string,
  status: string
): Promise<{ message: string; purchase: Purchase }> {
  return apiPatch(`/purchases/${encodeURIComponent(id)}/status`, { status });
}