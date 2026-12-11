'use client';

import { useRef, useState, type FormEvent } from 'react';
import { saveInventoryProduct } from '@/lib/api/inventory';
import type { Category, Product } from './types';
import { buttonClass, errorMessage, inputClass, InventoryDialog, Notice, primaryClass } from './ui';
import { useTranslation } from '@/i18n/TranslationContext';

type Props = {
    product: Product | null;
    categories: Category[];
    onSaved: (message: string) => void;
    onClose: () => void;
};
export default function ProductForm({ product, categories, onSaved, onClose }: Props) {
    const { t } = useTranslation();
    const [form, setForm] = useState({
        name: product?.name ?? '',
        description: product?.description ?? '',
        category: product?.category_id ? String(product.category_id) : '',
        purchase: product?.purchase_price ?? '',
        selling: product?.selling_price ?? '',
        vat: String(product?.vat_rate ?? 20),
        stock: String(product?.stock_quantity ?? 0),
        minimum: String(product?.minimum_stock ?? 0)
    });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const submitting = useRef(false);
    function update(key: keyof typeof form, value: string) {
        setForm((current) => ({ ...current, [key]: value }));
        setError('');
    }
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (submitting.current) return;
        const decimal = /^\d+(\.\d{1,2})?$/;
        if (!form.name.trim()) {
            setError(t('inv.enterProductName'));
            return;
        }
        if (![form.purchase, form.selling].every((value) => decimal.test(value) && Number(value) <= 99999999.99)) {
            setError(t('inv.priceRange'));
            return;
        }
        if (Number(form.selling) < 0.01) {
            setError(t('inv.sellingPriceMin'));
            return;
        }
        if (
            ![form.minimum, ...(!product ? [form.stock] : [])].every(
                (value) => /^\d+$/.test(value) && Number(value) <= 2147483647
            )
        ) {
            setError(t('inv.stockRange'));
            return;
        }
        submitting.current = true;
        setBusy(true);
        setError('');
        try {
            await saveInventoryProduct(
                {
                    name: form.name.trim(),
                    description: form.description.trim(),
                    category_id: form.category ? Number(form.category) : null,
                    purchase_price: Number(form.purchase),
                    selling_price: Number(form.selling),
                    vat_rate: Number(form.vat),
                    minimum_stock: Number(form.minimum),
                    ...(!product && { stock_quantity: Number(form.stock) })
                },
                product?.id
            );
            onSaved(product ? t('inv.productUpdated') : t('inv.productCreated'));
        } catch (error) {
            setError(errorMessage(error, t('inv.unableToComplete')));
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }
    return (
        <InventoryDialog title={product ? t('inv.editProduct') : t('common.addProduct')} busy={busy} onClose={onClose}>
            <form onSubmit={submit}>
                <fieldset disabled={busy} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="text-sm font-medium">
                            {t('inv.productName')}
                            <input
                                autoFocus
                                required
                                maxLength={100}
                                value={form.name}
                                onChange={(event) => update('name', event.target.value)}
                                className={inputClass}
                            />
                        </label>
                        <label htmlFor="product-category" className="text-sm font-medium">
                            {t('common.category')}
                            <select
                                id="product-category"
                                value={form.category}
                                onChange={(event) => update('category', event.target.value)}
                                className={inputClass}
                            >
                                <option value="">{t('inv.uncategorized')}</option>
                                {categories.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        {(
                            [
                                ['purchase', t('inv.purchasePriceWithoutVat')],
                                ['selling', t('inv.sellingPrice')]
                            ] as const
                        ).map(([key, label]) => (
                            <label key={key} className="text-sm font-medium">
                                {label}
                                <input
                                    required
                                    type="text"
                                    inputMode="numeric"
                                    value={form[key]}
                                    onChange={(event) => {
                                        const value = event.target.value.replace(',', '.');
                                        if (/^\d{0,8}(\.\d{0,2})?$/.test(value)) update(key, value);
                                    }}
                                    placeholder={t('inv.pricePlaceholder')}
                                    className={inputClass}
                                />
                            </label>
                        ))}
                        <label htmlFor="product-vat" className="text-sm font-medium">
                            {t('inv.vatRate')}
                            <select
                                id="product-vat"
                                value={form.vat}
                                onChange={(event) => update('vat', event.target.value)}
                                className={inputClass}
                            >
                                <option value="20">20%</option>
                                <option value="14">14%</option>
                                <option value="10">10%</option>
                                <option value="7">7%</option>
                                <option value="0">{t('inv.vatZero')}</option>
                            </select>
                        </label>
                        {!product && (
                            <label className="text-sm font-medium">
                                {t('inv.openingStock')}
                                <input
                                    required
                                    type="text"
                                    inputMode="numeric"
                                    value={form.stock}
                                    onChange={(event) => {
                                        const value = event.target.value;
                                        if (/^\d{0,8}$/.test(value)) {
                                            update('stock', value);
                                        }
                                    }}
                                    className={inputClass}
                                />
                            </label>
                        )}
                        <label className="text-sm font-medium">
                            {t('inv.minimumStock')}
                            <input
                                required
                                type="text"
                                inputMode="numeric"
                                value={form.minimum}
                                onChange={(event) => {
                                    const value = event.target.value;
                                    if (/^\d{0,8}$/.test(value)) {
                                        update('minimum', value);
                                    }
                                }}
                                className={inputClass}
                            />
                        </label>
                    </div>
                    <label className="block text-sm font-medium">
                        {t('common.description')} <span className="font-normal text-slate-400">{t('inv.optional')}</span>
                        <textarea
                            rows={3}
                            value={form.description}
                            onChange={(event) => update('description', event.target.value)}
                            className={inputClass}
                        />
                    </label>
                    {product && (
                        <p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
                            {t('inv.currentStockInfo', { count: String(product.stock_quantity) })}
                        </p>
                    )}
                    {error && <Notice error>{error}</Notice>}
                    <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                        <button type="button" className={buttonClass} onClick={onClose}>
                            {t('common.cancel')}
                        </button>
                        <button className={primaryClass} disabled={busy}>
                            {busy ? t('common.saving') : t('inv.saveProduct')}
                        </button>
                    </div>
                </fieldset>
            </form>
        </InventoryDialog>
    );
}
