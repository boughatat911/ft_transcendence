'use client';

import { InventoryDialog, buttonClass, inputClass, primaryClass, Notice, errorMessage } from './ui';
import { useRef, useState } from 'react';
import { bulkUpdateProducts } from '@/lib/api/inventory';
import type { Category, BulkProductChanges } from './types';

type Props = {
    productIds: number[];
    categories: Category[];
    onClose: () => void;
    onSaved: (message: string) => void;
};

export default function BulkEditProductsDialog({ productIds, categories, onClose, onSaved }: Props) {
    const [purchasePrice, setPurchasePrice] = useState('');
    const [sellingPrice, setSellingPrice] = useState('');
    const [minimumStock, setMinimumStock] = useState('');
    const [categoryValue, setCategoryValue] = useState('keep');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const submitting = useRef(false);

    function parsePrice(value: string, label: string): number {
        if (!/^\d{1,8}(\.\d{1,2})?$/.test(value)) {
            throw new Error(`${label}: enter a valid amount, for example 25.50.`);
        }
        return Number(value);
    }

    async function handleSave() {
        if (submitting.current) return;

        submitting.current = true;
        setSaving(true);
        setError('');
        let updatedCount: number;

        try {
            if (productIds.length === 0) {
                throw new Error('Select at least one product.');
            }

            const changes: BulkProductChanges = {};
            if (purchasePrice !== '') {
                changes.purchase_price = parsePrice(purchasePrice, 'Purchase price');
            }
            if (sellingPrice !== '') {
                changes.selling_price = parsePrice(sellingPrice, 'Selling price');
            }
            if (minimumStock !== '') {
                if (!/^\d{1,10}$/.test(minimumStock) || Number(minimumStock) > 2147483647) {
                    throw new Error('Minimum stock must be a valid non-negative integer.');
                }
                changes.minimum_stock = Number(minimumStock);
            }

            if (categoryValue === 'none') {
                changes.category_id = null;
            } else if (categoryValue !== 'keep') {
                const categoryId = Number(categoryValue);
                if (!categories.some((category) => category.id === categoryId)) {
                    throw new Error('Choose a valid category.');
                }
                changes.category_id = categoryId;
            }

            if (Object.keys(changes).length === 0) {
                throw new Error('Choose at least one field to change.');
            }

            const result = await bulkUpdateProducts({ product_ids: productIds, changes });
            updatedCount = result.updated_count;
        } catch (error) {
            setError(errorMessage(error));
            return;
        } finally {
            submitting.current = false;
            setSaving(false);
        }

        onSaved(`${updatedCount} products updated successfully.`);
    }

    return (
        <InventoryDialog title="Bulk edit products" busy={saving} onClose={onClose}>
            <fieldset disabled={saving} className="min-w-0 space-y-4">
                <legend className="sr-only">Bulk product changes</legend>
                <p className="text-sm text-slate-600">Editing {productIds.length} selected products.</p>

                <p className="text-sm text-slate-500">Changes will apply to every selected product.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium">
                        Purchase price (MAD)
                        <input
                            type="text"
                            inputMode="decimal"
                            placeholder="Keep unchanged"
                            value={purchasePrice}
                            onChange={(event) => {
                                const value = event.target.value;
                                if (/^\d{0,8}(\.\d{0,2})?$/.test(value)) {
                                    setPurchasePrice(value);
                                }
                            }}
                            className={inputClass}
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        Selling price (MAD)
                        <input
                            type="text"
                            inputMode="decimal"
                            placeholder="Keep unchanged"
                            value={sellingPrice}
                            onChange={(event) => {
                                const value = event.target.value;
                                if (/^\d{0,8}(\.\d{0,2})?$/.test(value)) {
                                    setSellingPrice(value);
                                }
                            }}
                            className={inputClass}
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        Category
                        <select
                            value={categoryValue}
                            onChange={(event) => setCategoryValue(event.target.value)}
                            className={inputClass}
                        >
                            <option value="keep">Keep unchanged</option>
                            <option value="none">Uncategorized</option>

                            {categories.map((category) => (
                                <option key={category.id} value={String(category.id)}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block text-sm font-medium">
                        Minimum stock
                        <input
                            type="text"
                            inputMode="numeric"
                            placeholder="Keep unchanged"
                            value={minimumStock}
                            onChange={(event) => {
                                const value = event.target.value;
                                if (/^\d{0,10}$/.test(value) && Number(value) <= 2147483647) {
                                    setMinimumStock(value);
                                }
                            }}
                            className={inputClass}
                        />
                    </label>
                </div>

                {/* <p className="text-xs text-slate-500">
                    Leave a field empty to keep its current value. Minimum stock changes the low-stock threshold, not
                    the available quantity.
                </p> */}
                {error && <Notice error>{error}</Notice>}
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        className={primaryClass}
                        disabled={saving}
                        onClick={() => void handleSave()}
                    >
                        {saving ? 'Saving…' : `Apply to ${productIds.length} products`}
                    </button>
                    <button type="button" className={buttonClass} disabled={saving} onClick={onClose}>
                        Cancel
                    </button>
                </div>
            </fieldset>
        </InventoryDialog>
    );
}
