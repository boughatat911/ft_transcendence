"use client";

import { Package, Pencil, Trash2, ArrowUpDown } from 'lucide-react';
import type { Product } from './types';
import { buttonClass, money, StockBadge } from './ui';
import { useTranslation } from '@/i18n/TranslationContext';

type Props = {
    products: Product[];
    selectedIds: number[];
    onToggleSelection: (productId: number) => void;
    onEdit: (product: Product) => void;
    onStock: (product: Product) => void;
    onDelete: (product: Product) => void;
};

export default function ProductList({ products, selectedIds, onToggleSelection, onEdit, onStock, onDelete }: Props) {
    const { t, locale } = useTranslation();
    if (!products.length)
        return (
            <div className="py-14 text-center">
                <Package aria-hidden="true" className="mx-auto mb-3 text-slate-300" size={36} />
                <h2 className="font-semibold">{t('inv.noProductsFound')}</h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                    {t('inv.noProductsHint')}
                </p>
            </div>
        );
    const columns = 'xl:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_140px]';
    return (
        <>
            <div
                aria-hidden="true"
                className={`hidden gap-4 border-b border-slate-100 px-1 pb-3 text-xs font-medium uppercase tracking-wide text-slate-400 xl:grid ${columns}`}
            >
                <span>{t('inv.columnProduct')}</span>
                <span>{t('inv.columnCategory')}</span>
                <span>{t('inv.columnPrice')}</span>
                <span>{t('inv.columnStock')}</span>
                <span className="text-right">{t('inv.columnActions')}</span>
            </div>
            <ul aria-label={t('inv.inventoryProducts')} className="divide-y divide-slate-100">
                {products.map((product) => (
                    <li key={product.id} className={`grid min-w-0 items-center gap-4 py-5 sm:grid-cols-2 ${columns}`}>
                        <div className="min-w-0">
                            {/* <p className="break-words font-semibold">{product.name}</p> */}
                            <label className="flex min-h-11 cursor-pointer items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={selectedIds.includes(product.id)}
                                    onChange={() => onToggleSelection(product.id)}
                                    aria-label={t('inv.selectProduct', { name: product.name })}
                                    className="h-4 w-4 shrink-0 accent-indigo-600"
                                />

                                <span className="min-w-0 break-words font-semibold">{product.name}</span>
                            </label>
                            {product.description && (
                                <p className="mt-2 line-clamp-2 break-words text-xs text-slate-400">
                                    {product.description}
                                </p>
                            )}
                        </div>
                        <div className="min-w-0 text-sm">
                            <p className="mb-1 text-xs text-slate-400 xl:hidden">{t('common.category')}</p>
                            <p className="break-words">{product.category?.name ?? t('inv.uncategorized')}</p>
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold">{money(product.selling_price, locale)}</p>
                            <p className="mt-1 text-xs text-slate-500">{t('inv.cost', { price: money(product.purchase_price, locale) })}</p>
                        </div>
                        <div>
                            <StockBadge product={product} />
                            <p className="mt-2 text-xs text-slate-500">
                                {t('inv.stockInfo', {
                                    quantity: String(product.stock_quantity),
                                    minimum: String(product.minimum_stock),
                                })}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-1 sm:col-span-2 xl:col-span-1 xl:justify-end">
                            <button
                                type="button"
                                title={t('inv.editProductAria', { name: product.name })}
                                aria-label={t('inv.editProductAria', { name: product.name })}
                                className={`${buttonClass} !px-3`}
                                onClick={() => onEdit(product)}
                            >
                                <Pencil aria-hidden="true" size={16} />
                            </button>
                            <button
                                type="button"
                                title={t('inv.stockForProduct', { name: product.name })}
                                aria-label={t('inv.stockForProduct', { name: product.name })}
                                className={`${buttonClass} !px-3`}
                                onClick={() => onStock(product)}
                            >
                                <ArrowUpDown aria-hidden="true" size={16} />
                            </button>
                            <button
                                type="button"
                                title={t('inv.deleteProduct', { name: product.name })}
                                aria-label={t('inv.deleteProduct', { name: product.name })}
                                className={`${buttonClass} !px-3 !text-rose-600`}
                                onClick={() => onDelete(product)}
                            >
                                <Trash2 aria-hidden="true" size={16} />
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}
