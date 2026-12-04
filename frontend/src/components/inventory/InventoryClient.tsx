'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Hexagon, Plus, RefreshCw, Search, DollarSign, CircleX, AlertTriangle } from 'lucide-react';
import PageHead from '@/components/ui/PageHead';
import StatisticCard from '@/components/sales/StatisticCard';
import { getCategories, getInventoryProducts, getInventoryStats, exportInventoryProducts } from '@/lib/api/inventory';
import ProductForm from './ProductForm';
import ImportProductsDialog from './ImportProductsDialog';
import ProductList from './ProductList';
import StockPanel from './StockPanel';
import DeleteProductDialog from './DeleteProductDialog';
import ReferenceManager from './ReferenceManager';
import type { Category, Filters, Product, ProductPage, InventoryStats } from './types';
import { buttonClass, errorMessage, inputClass, Notice, panelClass, primaryClass, statusNames } from './ui';
import BulkEditProductsDialog from './BulkEditProductsDialog';
import AccessDenied from '@/components/shared/AccessDenied';
import { ApiError } from '@/lib/api/client';

const initialFilters: Filters = {
    search: '',
    category_id: '',
    status: '',
    sort: 'updated_at',
    order: 'desc'
};
type Data = {
    page: ProductPage;
    stats: InventoryStats;
    categories: Category[];
};
type Action = { type: 'create' } | { type: 'edit' | 'delete' | 'stock'; product: Product } | null;

export default function InventoryClient() {
    const [data, setData] = useState<Data | null>(null);
    const [filters, setFilters] = useState<Filters>(initialFilters);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [reload, setReload] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [action, setAction] = useState<Action>(null);
    const [showImport, setShowImport] = useState(false);
    const [exporting, setExporting] = useState<'csv' | 'json' | null>(null);
    const [exportError, setExportError] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [showBulkEdit, setShowBulkEdit] = useState(false);
    const [accessDenied, setAccessDenied] = useState(false);

    async function handleExport(format: 'csv' | 'json') {
        if (exporting) return;

        setExporting(format);
        setExportError('');

        try {
            await exportInventoryProducts(format);
        } catch (error) {
            setExportError(errorMessage(error));
        } finally {
            setExporting(null);
        }
    }

    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            setError('');
            setAccessDenied(false);
            setSelectedIds([]);
            try {
                const [result, stats, categories] = await Promise.all([
                    getInventoryProducts(filters, page),
                    getInventoryStats(),
                    getCategories()
                ]);
                if (!cancelled) {
                    setData({
                        page: result,
                        stats,
                        categories
                    });
                    if (page > Math.max(1, result.meta.total_pages)) setPage(Math.max(1, result.meta.total_pages));
                }
            } catch (error) {
                if (!cancelled) {
                    if (error instanceof ApiError && error.status === 403) {
                        setAccessDenied(true);
                    } else {
                        setError(errorMessage(error));
                    }
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        void load();
        return () => {
            cancelled = true;
        };
    }, [filters, page, reload]);

    function changeFilter<Key extends keyof Filters>(key: Key, value: Filters[Key]) {
        setFilters((current) => ({ ...current, [key]: value }));
        setPage(1);
    }
    function searchProducts(event: FormEvent) {
        event.preventDefault();
        changeFilter('search', search.trim());
        setReload((value) => value + 1);
    }
    function clearFilters() {
        setFilters(initialFilters);
        setSearch('');
        setPage(1);
    }
    function changed(message: string) {
        setSuccess(message);
        setReload((value) => value + 1);
    }
    function saved(message: string) {
        setAction(null);
        changed(message);
    }
    const pages = Math.max(1, data?.page.meta.total_pages ?? 1);
    const hasFilters = Boolean(filters.search || filters.category_id || filters.status);
    function toggleProductSelection(productId: number) {
        setSelectedIds((current) =>
            current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]
        );
    }
    if (!loading && accessDenied) {
        return <AccessDenied message="You don't have permission to view Inventory." />;
    }
    return (
        <div className="space-y-5">
            <PageHead
                title="Inventory"
                // subtitle="Keep products organized and stock counts up to date."
            >
                {(['csv', 'json'] as const).map((format) => (
                    <button
                        key={format}
                        type="button"
                        disabled={loading || !data || Boolean(error) || exporting !== null}
                        onClick={() => void handleExport(format)}
                        className={buttonClass}
                    >
                        {exporting === format ? 'Exporting...' : `Export ${format.toUpperCase()}`}
                    </button>
                ))}
                <button
                    type="button"
                    className={buttonClass}
                    disabled={loading || !data || Boolean(error)}
                    onClick={() => setShowImport(true)}
                >
                    Import products
                </button>
                <button
                    type="button"
                    disabled={loading}
                    onClick={() => setReload((value) => value + 1)}
                    className={buttonClass}
                >
                    <RefreshCw aria-hidden="true" size={16} />
                    Refresh
                </button>
                <button
                    type="button"
                    disabled={loading || !data || Boolean(error)}
                    onClick={() => setAction({ type: 'create' })}
                    className={primaryClass}
                >
                    <Plus aria-hidden="true" size={17} />
                    Add product
                </button>
            </PageHead>
            <p className="text-xs text-slate-500"></p>

            {exporting && (
                <p role="status" className="text-sm text-slate-500">
                    Preparing your export…
                </p>
            )}

            {exportError && (
                <div role="alert">
                    <Notice error>{exportError}</Notice>
                </div>
            )}
            {success && (
                <Notice>
                    <div className="flex items-center justify-between gap-3">
                        <p>{success}</p>
                        <button
                            type="button"
                            className="min-h-11 shrink-0 px-2 text-xs underline"
                            onClick={() => setSuccess('')}
                        >
                            Dismiss
                        </button>
                    </div>
                </Notice>
            )}
            <section
                aria-label="Inventory overview"
                aria-busy={loading}
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                {[
                    {
                        label: 'Total Products',
                        value: data?.stats.total_products,
                        detail: data
                            ? `Across ${data.stats.category_count} ${
                                  data.stats.category_count === 1 ? 'category' : 'categories'
                              }`
                            : 'Across product categories',
                        icon: Hexagon,
                        tone: 'indigo' as const,
                        unit: ''
                    },
                    {
                        label: 'Total Stock Value',
                        value: data?.stats.total_stock_value,
                        detail: 'At purchase price',
                        icon: DollarSign,
                        tone: 'emerald' as const,
                        unit: 'MAD'
                    },
                    {
                        label: 'Low Stock',
                        value: data?.stats.low_stock_products,
                        detail: 'At or below minimum level',
                        icon: AlertTriangle,
                        tone: 'amber' as const,
                        unit: ''
                    },
                    {
                        label: 'Out of Stock',
                        value: data?.stats.out_of_stock_products,
                        detail: 'Unavailable to sell',
                        icon: CircleX,
                        tone: 'red' as const,
                        unit: ''
                    }
                ].map(({ label, value, detail, icon: Icon, tone, unit }) => (
                    <StatisticCard
                        key={label}
                        title={label}
                        value={
                            loading || error || value === undefined
                                ? '—'
                                : value.toLocaleString('en-US', { maximumFractionDigits: 2 })
                        }
                        currency={unit || undefined}
                        foot={detail}
                        tone={tone}
                        icon={<Icon aria-hidden="true" className="h-4 w-4 stroke-[1.9]" />}
                    />
                ))}
            </section>
            {error && (
                <Notice error>
                    <p>{error}</p>
                    <button
                        type="button"
                        className={`${buttonClass} mt-3`}
                        disabled={loading}
                        onClick={() => setReload((value) => value + 1)}
                    >
                        Retry inventory
                    </button>
                </Notice>
            )}
            {data && !error && (
                <fieldset disabled={loading} className="min-w-0 space-y-5">
                    <legend className="sr-only">Inventory controls</legend>
                    <ReferenceManager
                        categories={data.categories}
                        onSaved={changed}
                        onDeleted={(category) => {
                            setFilters((current) =>
                                current.category_id === String(category.id) ? { ...current, category_id: '' } : current
                            );
                            setPage(1);
                            changed('Category removed. Its products are now uncategorized.');
                        }}
                    />
                    <section className={panelClass} aria-labelledby="catalog-title" aria-busy={loading}>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <h2 id="catalog-title" className="font-semibold">
                                Product catalog
                            </h2>
                            {hasFilters && (
                                <button
                                    type="button"
                                    className="min-h-11 text-sm font-medium text-indigo-600"
                                    onClick={clearFilters}
                                >
                                    Clear filters
                                </button>
                            )}
                        </div>
                        <form onSubmit={searchProducts} className="mb-4 flex gap-2">
                            <div className="relative min-w-0 flex-1">
                                <Search aria-hidden="true" size={18} className="absolute left-3 top-3 text-slate-400" />
                                <input
                                    type="search"
                                    maxLength={100}
                                    aria-label="Search products"
                                    placeholder="Search product name"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    className={`${inputClass} !mt-0 !pl-10`}
                                />
                            </div>
                            <button className={buttonClass}>Search</button>
                        </form>
                        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <label htmlFor="category-filter" className="text-xs font-medium text-slate-500">
                                Category
                                <select
                                    id="category-filter"
                                    value={filters.category_id}
                                    onChange={(event) => changeFilter('category_id', event.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">All categories</option>
                                    {data.categories.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label htmlFor="stock-filter" className="text-xs font-medium text-slate-500">
                                Stock status
                                <select
                                    id="stock-filter"
                                    value={filters.status}
                                    onChange={(event) =>
                                        changeFilter('status', event.target.value as Filters['status'])
                                    }
                                    className={inputClass}
                                >
                                    <option value="">All stock</option>
                                    {Object.entries(statusNames).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label htmlFor="sort-filter" className="text-xs font-medium text-slate-500">
                                Sort by
                                <select
                                    id="sort-filter"
                                    value={filters.sort}
                                    onChange={(event) => changeFilter('sort', event.target.value as Filters['sort'])}
                                    className={inputClass}
                                >
                                    <option value="updated_at">Last updated</option>
                                    <option value="name">Name</option>
                                    <option value="stock_quantity">Stock quantity</option>
                                    <option value="selling_price">Selling price</option>
                                    <option value="purchase_price">Purchase price</option>
                                </select>
                            </label>
                            <label htmlFor="order-filter" className="text-xs font-medium text-slate-500">
                                Order
                                <select
                                    id="order-filter"
                                    value={filters.order}
                                    onChange={(event) => changeFilter('order', event.target.value as Filters['order'])}
                                    className={inputClass}
                                >
                                    <option value="desc">Descending</option>
                                    <option value="asc">Ascending</option>
                                </select>
                            </label>
                        </div>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                            <p role="status" className="text-sm text-slate-500">
                                {selectedIds.length} products selected
                            </p>

                            <button
                                type="button"
                                className={buttonClass}
                                disabled={loading || selectedIds.length === 0}
                                onClick={() => setShowBulkEdit(true)}
                            >
                                Bulk edit
                            </button>
                        </div>

                        {loading ? (
                            <p role="status" className="py-12 text-center text-slate-500">
                                Loading products…
                            </p>
                        ) : (
                            <ProductList
                                products={data.page.data}
                                selectedIds={selectedIds}
                                onToggleSelection={toggleProductSelection}
                                onEdit={(product) => setAction({ type: 'edit', product })}
                                onStock={(product) => setAction({ type: 'stock', product })}
                                onDelete={(product) => setAction({ type: 'delete', product })}
                            />
                        )}
                        <nav
                            aria-label="Product pages"
                            className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"
                        >
                            <p className="text-xs text-slate-500">
                                {data.page.meta.total} products · Page {Math.min(page, pages)} of {pages}
                            </p>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={loading || page <= 1}
                                    onClick={() => setPage((value) => value - 1)}
                                    className={buttonClass}
                                >
                                    Previous
                                </button>
                                <button
                                    type="button"
                                    disabled={loading || page >= pages}
                                    onClick={() => setPage((value) => value + 1)}
                                    className={buttonClass}
                                >
                                    Next
                                </button>
                            </div>
                        </nav>
                    </section>
                </fieldset>
            )}
            {!data && loading && (
                <div className={`${panelClass} py-12 text-center text-slate-500`} role="status">
                    Loading inventory…
                </div>
            )}
            {showBulkEdit && data && selectedIds.length > 0 && (
                <BulkEditProductsDialog
                    productIds={selectedIds}
                    categories={data.categories}
                    onClose={() => setShowBulkEdit(false)}
                    onSaved={(message) => {
                        setShowBulkEdit(false);
                        setSelectedIds([]);
                        changed(message);
                    }}
                />
            )}
            {showImport && (
                <ImportProductsDialog
                    onClose={() => setShowImport(false)}
                    onImported={(message) => {
                        setShowImport(false);
                        clearFilters();
                        changed(message);
                    }}
                />
            )}
            {data && action && (action.type === 'create' || action.type === 'edit') && (
                <ProductForm
                    product={action.type === 'edit' ? action.product : null}
                    categories={data.categories}
                    onSaved={saved}
                    onClose={() => setAction(null)}
                />
            )}
            {action?.type === 'stock' && (
                <StockPanel productId={action.product.id} onChanged={changed} onClose={() => setAction(null)} />
            )}
            {action?.type === 'delete' && (
                <DeleteProductDialog product={action.product} onDeleted={saved} onClose={() => setAction(null)} />
            )}
        </div>
    );
}
