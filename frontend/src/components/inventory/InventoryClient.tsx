'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Hexagon, Plus, RefreshCw, Search, DollarSign, CircleX, AlertTriangle } from 'lucide-react';
import PageHead from '@/components/ui/PageHead';
import StatisticCard from '@/components/sales/StatisticCard';
import { getCategories, getInventoryProducts, getInventoryStats, exportInventoryProducts } from '@/lib/api/inventory';
import { BouncingDots } from '@/components/loading-ui/bouncing-dots';
import ProductForm from './ProductForm';
import ImportProductsDialog from './ImportProductsDialog';
import ProductList from './ProductList';
import StockPanel from './StockPanel';
import DeleteProductDialog from './DeleteProductDialog';
import ReferenceManager from './ReferenceManager';
import type { Category, Filters, Product, ProductPage, InventoryStats } from './types';
import { buttonClass, errorMessage, inputClass, Notice, panelClass, primaryClass, statusKeys } from './ui';
import BulkEditProductsDialog from './BulkEditProductsDialog';
import AccessDenied from '@/components/shared/AccessDenied';
import { ApiError } from '@/lib/api/client';
import { useToast } from '@/components/ui/ToastProvider';
import { useTranslation } from '@/i18n/TranslationContext';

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
    const [action, setAction] = useState<Action>(null);
    const { toast } = useToast();
    const { t } = useTranslation();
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
                toast(t("common.exported", { format: format.toUpperCase() }), 'success');
            } catch (error) {
                setExportError(errorMessage(error, t('inv.unableToComplete')));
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
                        setError(errorMessage(error, t('inv.unableToComplete')));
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
        toast(message, 'success');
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
        return <AccessDenied message={t("common.noPermissionInventory")} />;
    }
    return (
        <div className="space-y-5">
            <PageHead
                title={t("nav.inventory")}
            >
                {(['csv', 'json'] as const).map((format) => (
                    <button
                        key={format}
                        type="button"
                        disabled={loading || !data || Boolean(error) || exporting !== null}
                        onClick={() => void handleExport(format)}
                        className={buttonClass}
                    >
                        {exporting === format ? t('common.exporting') : `${t('common.export')} ${format.toUpperCase()}`}
                    </button>
                ))}
                <button
                    type="button"
                    className={buttonClass}
                    disabled={loading || !data || Boolean(error)}
                    onClick={() => setShowImport(true)}
                >
                    {t('common.importProducts')}
                </button>
                <button
                    type="button"
                    disabled={loading}
                    onClick={() => setReload((value) => value + 1)}
                    className={buttonClass}
                >
                    <RefreshCw aria-hidden="true" size={16} />
                    {t('common.refresh')}
                </button>
                <button
                    type="button"
                    disabled={loading || !data || Boolean(error)}
                    onClick={() => setAction({ type: 'create' })}
                    className={primaryClass}
                >
                    <Plus aria-hidden="true" size={17} />
                    {t('common.addProduct')}
                </button>
            </PageHead>
            <p className="text-xs text-slate-500"></p>

            {exporting && (
                <p role="status" className="text-sm text-slate-500">
                    {t('common.preparing')}
                </p>
            )}

            {exportError && (
                <div role="alert">
                    <Notice error>{exportError}</Notice>
                </div>
            )}
            <section
                aria-label={t('common.inventoryOverview')}
                aria-busy={loading}
                className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
                {[
                    {
                        label: t('common.totalProducts'),
                        value: data?.stats.total_products,
                        detail: data
                            ? t('common.acrossCategories', {
                                  count: String(data.stats.category_count),
                                  label: data.stats.category_count === 1 ? t('common.category') : t('inventory.categories')
                              })
                            : t('common.acrossProductCategories'),
                        icon: Hexagon,
                        tone: 'indigo' as const,
                        unit: ''
                    },
                    {
                        label: t('common.totalStockValue'),
                        value: data?.stats.total_stock_value,
                        detail: t('common.atPurchasePrice'),
                        icon: DollarSign,
                        tone: 'emerald' as const,
                        unit: 'MAD'
                    },
                    {
                        label: t('common.lowStock'),
                        value: data?.stats.low_stock_products,
                        detail: t('common.atOrBelowMinimum'),
                        icon: AlertTriangle,
                        tone: 'amber' as const,
                        unit: ''
                    },
                    {
                        label: t('common.outOfStock'),
                        value: data?.stats.out_of_stock_products,
                        detail: t('common.unavailableToSell'),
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
                                ? ' '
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
                        {t('common.retryInventory')}
                    </button>
                </Notice>
            )}
            {data && !error && (
                <fieldset disabled={loading} className="min-w-0 space-y-5">
                    <legend className="sr-only">{t('common.inventoryControls')}</legend>
                    <ReferenceManager
                        categories={data.categories}
                        onSaved={changed}
                        onDeleted={(category) => {
                            setFilters((current) =>
                                current.category_id === String(category.id) ? { ...current, category_id: '' } : current
                            );
                            setPage(1);
                            changed(t('common.categoryRemoved'));
                        }}
                    />
                    <section className={panelClass} aria-labelledby="catalog-title" aria-busy={loading}>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <h2 id="catalog-title" className="font-semibold">
                                {t('common.productCatalog')}
                            </h2>
                            {hasFilters && (
                                <button
                                    type="button"
                                    className="min-h-11 text-sm font-medium text-indigo-600"
                                    onClick={clearFilters}
                                >
                                    {t('common.clearFilters')}
                                </button>
                            )}
                        </div>
                        <form onSubmit={searchProducts} className="mb-4 flex gap-2">
                            <div className="relative min-w-0 flex-1">
                                <Search aria-hidden="true" size={18} className="absolute left-3 top-3 text-slate-400" />
                                <input
                                    type="search"
                                    maxLength={100}
                                    aria-label={t('common.search')}
                                    placeholder={t('common.searchProductName')}
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    className={`${inputClass} !mt-0 !pl-10`}
                                />
                            </div>
                            <button className={buttonClass}>{t('common.search')}</button>
                        </form>
                        <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <label htmlFor="category-filter" className="text-xs font-medium text-slate-500">
                                {t('common.category')}
                                <select
                                    id="category-filter"
                                    value={filters.category_id}
                                    onChange={(event) => changeFilter('category_id', event.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">{t('common.allCategories')}</option>
                                    {data.categories.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label htmlFor="stock-filter" className="text-xs font-medium text-slate-500">
                                {t('common.stockStatus')}
                                <select
                                    id="stock-filter"
                                    value={filters.status}
                                    onChange={(event) =>
                                        changeFilter('status', event.target.value as Filters['status'])
                                    }
                                    className={inputClass}
                                >
                                    <option value="">{t('common.allStock')}</option>
                                    {Object.entries(statusKeys).map(([value, labelKey]) => (
                                        <option key={value} value={value}>
                                            {t(labelKey)}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label htmlFor="sort-filter" className="text-xs font-medium text-slate-500">
                                {t('common.sortBy')}
                                <select
                                    id="sort-filter"
                                    value={filters.sort}
                                    onChange={(event) => changeFilter('sort', event.target.value as Filters['sort'])}
                                    className={inputClass}
                                >
                                    <option value="updated_at">{t('common.lastUpdated')}</option>
                                    <option value="name">{t('common.name')}</option>
                                    <option value="stock_quantity">{t('common.stockQuantity')}</option>
                                    <option value="selling_price">{t('common.sellingPrice')}</option>
                                    <option value="purchase_price">{t('common.purchasePrice')}</option>
                                </select>
                            </label>
                            <label htmlFor="order-filter" className="text-xs font-medium text-slate-500">
                                {t('common.order')}
                                <select
                                    id="order-filter"
                                    value={filters.order}
                                    onChange={(event) => changeFilter('order', event.target.value as Filters['order'])}
                                    className={inputClass}
                                >
                                    <option value="desc">{t('common.descending')}</option>
                                    <option value="asc">{t('common.ascending')}</option>
                                </select>
                            </label>
                        </div>
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                            <p role="status" className="text-sm text-slate-500">
                                {t('common.productsSelected', { count: String(selectedIds.length) })}
                            </p>

                            <button
                                type="button"
                                className={buttonClass}
                                disabled={loading || selectedIds.length === 0}
                                onClick={() => setShowBulkEdit(true)}
                            >
                                {t('common.bulkEdit')}
                            </button>
                        </div>

                        {loading ? (
                            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
                                <BouncingDots className="w-16 text-indigo-600" />
                                <p className="mt-4 text-xs font-medium text-slate-400">{t('common.loadingProducts')}</p>
                            </div>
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
                            aria-label={t('inv.productPages')}
                            className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"
                        >
                            <p className="text-xs text-slate-500">
                                {t('common.pageOf', {
                                    total: String(data.page.meta.total),
                                    current: String(Math.min(page, pages)),
                                    pages: String(pages),
                                })}
                            </p>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={loading || page <= 1}
                                    onClick={() => setPage((value) => value - 1)}
                                    className={buttonClass}
                                >
                                    {t('common.previous')}
                                </button>
                                <button
                                    type="button"
                                    disabled={loading || page >= pages}
                                    onClick={() => setPage((value) => value + 1)}
                                    className={buttonClass}
                                >
                                    {t('common.next')}
                                </button>
                            </div>
                        </nav>
                    </section>
                </fieldset>
            )}
            {!data && loading && (
                <div className={`${panelClass} py-12 text-center text-slate-500`} role="status">
                    <BouncingDots className="w-16 text-indigo-600" />
                    <p className="mt-4 text-xs font-medium text-slate-400">{t('common.loadingInventory')}</p>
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
