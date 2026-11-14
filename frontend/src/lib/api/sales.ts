import { apiPost } from './client';
import type { CreateSaleInput, SaleResult } from '@/components/caisse/types';

export function createSale(input: CreateSaleInput): Promise<SaleResult> {
    return apiPost<SaleResult>('/sales', input);
}
