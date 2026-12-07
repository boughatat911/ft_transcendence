'use client';

import { useRef, useState, type FormEvent } from 'react';
import { saveInventoryProduct } from '@/lib/api/inventory';
import type { Category, Product } from './types';
import { buttonClass, errorMessage, inputClass, InventoryDialog, Notice, primaryClass } from './ui';

type Props = {
    product: Product | null;
    categories: Category[];
    onSaved: (message: string) => void;
    onClose: () => void;
};
export default function ProductForm({ product, categories, onSaved, onClose }: Props) {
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
            setError('Enter a product name.');
            return;
        }
        if (![form.purchase, form.selling].every((value) => decimal.test(value) && Number(value) <= 99999999.99)) {
            setError('Prices must be between 0 and 99,999,999.99 MAD, with at most two decimals.');
            return;
        }
        if (Number(form.selling) < 0.01) {
            setError('Selling price must be at least 0.01 MAD, otherwise the Caisse would sell it for free.');
            return;
        }
        if (
            ![form.minimum, ...(!product ? [form.stock] : [])].every(
                (value) => /^\d+$/.test(value) && Number(value) <= 2147483647
            )
        ) {
            setError('Stock values must be whole numbers between 0 and 2,147,483,647.');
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
            onSaved(product ? 'Product updated.' : 'Product created.');
        } catch (error) {
            setError(errorMessage(error));
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }
    return (
        <InventoryDialog title={product ? 'Edit product' : 'Add product'} busy={busy} onClose={onClose}>
            <form onSubmit={submit}>
                <fieldset disabled={busy} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="text-sm font-medium">
                            Product name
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
                            Category
                            <select
                                id="product-category"
                                value={form.category}
                                onChange={(event) => update('category', event.target.value)}
                                className={inputClass}
                            >
                                <option value="">Uncategorized</option>
                                {categories.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        {(
                            [
                                ['purchase', 'Purchase price without VAT (MAD)'],
                                ['selling', 'Selling price (MAD)']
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
                                    placeholder="0.00"
                                    className={inputClass}
                                />
                            </label>
                        ))}
                        <label htmlFor="product-vat" className="text-sm font-medium">
                            VAT rate (included in selling price)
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
                                <option value="0">0% (no VAT)</option>
                            </select>
                        </label>
                        {!product && (
                            <label className="text-sm font-medium">
                                Opening stock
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
                            Minimum stock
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
                        Description <span className="font-normal text-slate-400">(optional)</span>
                        <textarea
                            rows={3}
                            value={form.description}
                            onChange={(event) => update('description', event.target.value)}
                            className={inputClass}
                        />
                    </label>
                    {product && (
                        <p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
                            Current stock: {product.stock_quantity} units. Use Adjust stock to change quantities and
                            keep a movement history.
                        </p>
                    )}
                    {error && <Notice error>{error}</Notice>}
                    <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                        <button type="button" className={buttonClass} onClick={onClose}>
                            Cancel
                        </button>
                        <button className={primaryClass} disabled={busy}>
                            {busy ? 'Saving…' : 'Save product'}
                        </button>
                    </div>
                </fieldset>
            </form>
        </InventoryDialog>
    );
}
