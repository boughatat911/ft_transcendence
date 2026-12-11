'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Package, Search, RefreshCw } from 'lucide-react';
import { getProducts } from '@/lib/api/products';
import type { CartItem, Product } from './types';
import { buttonClass, inputClass, money, Notice, panelClass, primaryClass } from './ui';
import { useTranslation } from '@/i18n/TranslationContext';

export default function ProductPicker({ onAdd, cart }: { onAdd: (product: Product) => void; cart: CartItem[] }) {
    const { t, locale } = useTranslation();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [total, setTotal] = useState(0);
    const [reload, setReload] = useState(0);
    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            setError('');
            try {
                const result = await getProducts(search, page);
                if (!cancelled) {
                    setProducts(result.data);
                    setTotalPages(result.meta.total_pages);
                    setTotal(result.meta.total);
                    if (page > Math.max(1, result.meta.total_pages)) setPage(Math.max(1, result.meta.total_pages));
                }
            } catch (error) {
                if (!cancelled) setError(error instanceof Error ? error.message : t('caisseSales.unableToLoadProducts'));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        void load();
        return () => {
            cancelled = true;
        };
    }, [search, page, reload]);
    function searchProducts(event: FormEvent) {
        event.preventDefault();
        setSearch(searchInput.trim());
        setPage(1);
        setReload((value) => value + 1);
    }
    return (
        <section className={panelClass} aria-labelledby="products-title" aria-busy={loading}>
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 id="products-title" className="text-base font-semibold">
                        {t('caisseSales.products')}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">{t('caisseSales.searchByName')}</p>
                </div>
                <button
                    type="button"
                    aria-label={t('caisseSales.refreshProducts')}
                    disabled={loading}
                    className={`${buttonClass} !px-3`}
                    onClick={() => setReload((value) => value + 1)}
                >
                    <RefreshCw aria-hidden="true" size={16} />
                </button>
            </div>
            <form onSubmit={searchProducts} className="my-5 flex gap-2">
                <div className="relative min-w-0 flex-1">
                    <Search aria-hidden="true" size={18} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        type="search"
                        aria-label={t('caisseSales.searchProducts')}
                        placeholder={t('caisseSales.productName')}
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        className={`${inputClass} !mt-0 !pl-10`}
                    />
                </div>
                <button className={buttonClass}>{t('caisseSales.search')}</button>
            </form>
            {loading ? (
                <p role="status" className="py-16 text-center text-slate-500">
                    {t('caisseSales.loadingProducts')}
                </p>
            ) : error ? (
                <Notice error>
                    <p>{error}</p>
                    <button
                        type="button"
                        className={`${buttonClass} mt-3`}
                        onClick={() => setReload((value) => value + 1)}
                    >
                        {t('caisseSales.retryProducts')}
                    </button>
                </Notice>
            ) : products.length === 0 ? (
                <div className="py-16 text-center">
                    <Package aria-hidden="true" className="mx-auto mb-3 text-slate-300" size={36} />
                    <p className="font-medium">{t('caisseSales.noProductsFound')}</p>
                    <p className="mt-1 text-sm text-slate-500">
                        {t('caisseSales.tryDifferentName')}
                    </p>
                </div>
            ) : (
                <ul
                    tabIndex={0}
                    aria-label={t('caisseSales.availableProducts')}
                    className="grid max-h-[34rem] grid-cols-1 gap-3 overflow-y-auto pr-1 focus-visible:outline-indigo-500 sm:grid-cols-2 2xl:grid-cols-3"
                >
                    {products.map((product) => {
                        const inCart = cart.find((item) => item.product.id === product.id)?.quantity ?? 0;
                        const available = product.stock_quantity - inCart;
                        return (
                            <li
                                key={product.id}
                                className="flex min-w-0 flex-col rounded-xl border border-slate-200 p-4 transition hover:border-indigo-200"
                            >
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <span className="rounded-lg bg-indigo-50 p-2 text-indigo-500">
                                        <Package size={20} aria-hidden="true" />
                                    </span>
                                    <span
                                        className={`rounded-full px-2 py-1 text-xs ${
                                            product.stock_quantity > 0
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        {product.stock_quantity > 0
                                            ? `${product.stock_quantity} ${t('caisseSales.inStock')}`
                                            : t('caisseSales.outOfStock')}
                                    </span>
                                </div>
                                <h3 className="break-words font-semibold">{product.name}</h3>
                                <p className="mb-4 mt-3 text-lg font-bold">{money(product.selling_price, locale)}</p>
                                <button
                                    type="button"
                                    disabled={available <= 0}
                                    onClick={() => onAdd(product)}
                                    className={`${primaryClass} mt-auto w-full`}
                                    aria-label={`${t('caisseSales.addToSale')} ${product.name}`}
                                >
                                    {product.stock_quantity <= 0
                                        ? t('caisseSales.outOfStock')
                                        : available <= 0
                                        ? t('caisseSales.allStockInCart')
                                        : inCart > 0
                                        ? t('caisseSales.addAnother', { count: inCart })
                                        : t('caisseSales.addToSale')}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
            {!loading && !error && totalPages > 0 && (
                <nav
                    aria-label={t('caisseSales.productPages')}
                    className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"
                >
                    <span className="text-xs text-slate-500">
                        {t('caisseSales.productsPageOf', { total, current: page, pages: totalPages })}
                    </span>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((value) => value - 1)}
                            className={buttonClass}
                        >
                            {t('caisseSales.previous')}
                        </button>
                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => setPage((value) => value + 1)}
                            className={buttonClass}
                        >
                            {t('caisseSales.next')}
                        </button>
                    </div>
                </nav>
            )}
        </section>
    );
}
