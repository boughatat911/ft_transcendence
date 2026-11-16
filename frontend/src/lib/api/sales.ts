import { ApiError, apiGet, apiPost } from './client';
import type { CreateSaleInput, SaleResult } from '@/components/caisse/types';

const pendingKey = 'sellerflow-pending-checkout';

export function pendingSale(): CreateSaleInput | null {
    try {
        const value = sessionStorage.getItem(pendingKey);
        if (!value) return null;
        const input = JSON.parse(value) as CreateSaleInput;
        if (!input || typeof input.request_id !== 'string' || !Array.isArray(input.items)) {
            throw new Error('Invalid pending payment');
        }
        return input;
    } catch {
        // Do not silently discard a payment whose server result is unknown.
        throw new Error(
            'Cannot read the saved payment. Enable browser session storage and reload. If the problem continues, reconcile the last sale in Sales history before clearing browser data.'
        );
    }
}

export async function createSale(input: CreateSaleInput): Promise<SaleResult> {
    const previous = pendingSale();
    const details = { ...(previous ?? input) };
    delete details.request_id;
    if (previous && JSON.stringify(details) !== JSON.stringify(input)) {
        throw new Error('A previous payment needs confirmation. Use Retry payment before starting another sale.');
    }
    const request = previous ?? { ...input, request_id: crypto.randomUUID() };
    sessionStorage.setItem(pendingKey, JSON.stringify(request));
    return submit(request);
}

async function submit(input: CreateSaleInput): Promise<SaleResult> {
    let result: SaleResult;
    try {
        result = await apiPost<SaleResult>('/sales', input);
    } catch (error) {
        if (error instanceof ApiError && [400, 404, 409].includes(error.status)) {
            sessionStorage.removeItem(pendingKey);
        }
        throw error;
    }
    sessionStorage.removeItem(pendingKey);
    return result;
}

export function retryPendingSale(): Promise<SaleResult> {
    const input = pendingSale();
    if (!input) throw new Error('No pending payment');
    return submit(input);
}

export type SaleRecord = {
    id: number;
    receipt_number: string;
    created_at: string;
    user_id: number | null;
    customer_id: number | null;
    payment_method: string;
    total: string;
    status: string;
};

export async function getSales(): Promise<SaleRecord[]> {
    const rows: SaleRecord[] = [];
    let page = 1;
    let totalPages = 1;
    do {
        const result = await apiGet<{
            data: SaleRecord[];
            meta: { total_pages: number };
        }>('/sales?page=' + page);
        rows.push(...result.data);
        totalPages = result.meta.total_pages;
        page += 1;
    } while (page <= totalPages);
    return rows;
}
