import { apiGet } from './client';
import type { ProductPage } from '@/components/caisse/types';

export function getProducts(search: string = '', page: number = 1): Promise<ProductPage> {
    const query = new URLSearchParams({
        search,
        page: String(page),
        limit: '20'
    });

    return apiGet<ProductPage>(`/product?${query.toString()}`);
}
