import { apiDelete, apiGet, apiPatch, apiPost, apiDownload } from './client';
import type {
    Category,
    Filters,
    InventoryStats,
    Product,
    ProductInput,
    ProductPage,
    StockMovement,
    Warehouse,
    BulkProductUpdateInput,
    BulkProductUpdateResult
} from '@/components/inventory/types';
import type { ImportProductRow, ImportPreview, ImportResult } from '@/components/inventory/import-types';

export function getInventoryProducts(filters: Partial<Filters> = {}, page = 1, limit = 20) {
    const query = new URLSearchParams({
        page: String(page),
        limit: String(limit)
    });
    for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
    return apiGet<ProductPage>(`/product?${query}`);
}
export const getWarehouse = () => apiGet<Warehouse>('/inventory/current');
export async function getInventoryStats(): Promise<InventoryStats> {
    const warehouse = await getWarehouse();
    return apiGet<InventoryStats>(`/inventory/${warehouse.id}/stats`);
}
export const getCategories = () => apiGet<Category[]>('/categories');
export const createCategory = (name: string) => apiPost<Category>('/categories', { name });
export const deleteCategory = (id: number) => apiDelete<{ deleted: boolean; id: number }>(`/categories/${id}`);
export const getInventoryProduct = (id: number) => apiGet<Product>(`/product/${id}`);
export const saveInventoryProduct = (product: ProductInput, id?: number) =>
    id === undefined ? apiPost<Product>('/product', product) : apiPatch<Product>(`/product/${id}`, product);
export const deleteInventoryProduct = (id: number) => apiDelete<{ deleted: boolean; id: number }>(`/product/${id}`);
export const getStockMovements = (id: number) => apiGet<StockMovement[]>(`/product/${id}/stock-movements`);
export const createAdjustment = (id: number, quantity: number, note: string, reference_id: string) =>
    apiPost<StockMovement>(`/product/${id}/stock-movements`, {
        type: 'adjustment',
        quantity,
        note,
        reference_id
    });
export function exportInventoryProducts(format: 'csv' | 'json') {
    return apiDownload(`/product/export?format=${format}`, `products.${format}`);
}
export function previewProductImport(rows: ImportProductRow[]) {
    return apiPost<ImportPreview>('/product/import/preview', { rows });
}

export function confirmProductImport(rows: ImportProductRow[], requestId: string) {
    return apiPost<ImportResult>('/product/import/confirm', {
        rows,
        request_id: requestId
    });
}
export function bulkUpdateProducts(input: BulkProductUpdateInput): Promise<BulkProductUpdateResult> {
    return apiPatch<BulkProductUpdateResult>('/product/bulk', input);
}
