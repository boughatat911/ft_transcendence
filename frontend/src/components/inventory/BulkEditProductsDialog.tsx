'use client';

import { InventoryDialog, buttonClass, inputClass, primaryClass, Notice, errorMessage } from './ui';
import { useRef, useState } from 'react';
import { bulkUpdateProducts } from '@/lib/api/inventory';
import type { Category, BulkProductChanges } from './types';
import { useTranslation } from '@/i18n/TranslationContext';

type Props = {
    productIds: number[];
    categories: Category[];
    onClose: () => void;
    onSaved: (message: string) => void;
};

export default function BulkEditProductsDialog({ productIds, categories, onClose, onSaved }: Props) {
    const { t } = useTranslation();
    const [purchasePrice, setPurchasePrice] = useState('');
    const [sellingPrice, setSellingPrice] = useState('');
    const [minimumStock, setMinimumStock] = useState('');
    const [categoryValue, setCategoryValue] = useState('keep');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const submitting = useRef(false);

    function parsePrice(value: string, label: string): number {
        if (!/^\d{1,8}(\.\d{1,2})?$/.test(value)) {
            throw new Error(t('inv.enterValidAmount', { label, example: '25.50' }));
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
                throw new Error(t('inv.selectAtLeastOneProduct'));
            }

            const changes: BulkProductChanges = {};
            if (purchasePrice !== '') {
                changes.purchase_price = parsePrice(purchasePrice, t('common.purchasePrice'));
            }
            if (sellingPrice !== '') {
                changes.selling_price = parsePrice(sellingPrice, t('common.sellingPrice'));
            }
            if (minimumStock !== '') {
                if (!/^\d{1,10}$/.test(minimumStock) || Number(minimumStock) > 2147483647) {
                    throw new Error(t('inv.minimumStockValidInteger'));
                }
                changes.minimum_stock = Number(minimumStock);
            }

            if (categoryValue === 'none') {
                changes.category_id = null;
            } else if (categoryValue !== 'keep') {
                const categoryId = Number(categoryValue);
                if (!categories.some((category) => category.id === categoryId)) {
                    throw new Error(t('inv.chooseValidCategory'));
                }
                changes.category_id = categoryId;
            }

            if (Object.keys(changes).length === 0) {
                throw new Error(t('inv.chooseAtLeastOneField'));
            }

            const result = await bulkUpdateProducts({ product_ids: productIds, changes });
            updatedCount = result.updated_count;
        } catch (error) {
            setError(errorMessage(error, t('inv.unableToComplete')));
            return;
        } finally {
            submitting.current = false;
            setSaving(false);
        }

        onSaved(t('inv.productsUpdated', { count: String(updatedCount) }));
    }

    return (
        <InventoryDialog title={t('inv.bulkEditTitle')} busy={saving} onClose={onClose}>
            <fieldset disabled={saving} className="min-w-0 space-y-4">
                <legend className="sr-only">{t('inv.bulkChangesLegend')}</legend>
                <p className="text-sm text-slate-600">
                    {t('inv.editingSelected', { count: String(productIds.length) })}
                </p>

                <p className="text-sm text-slate-500">{t('inv.changesApplyAll')}</p>
                <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium">
                        {t('inv.purchasePriceLabel')}
                        <input
                            type="text"
                            inputMode="decimal"
                            placeholder={t('inv.keepUnchanged')}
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
                        {t('inv.sellingPriceLabel')}
                        <input
                            type="text"
                            inputMode="decimal"
                            placeholder={t('inv.keepUnchanged')}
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
                        {t('common.category')}
                        <select
                            value={categoryValue}
                            onChange={(event) => setCategoryValue(event.target.value)}
                            className={inputClass}
                        >
                            <option value="keep">{t('inv.keepUnchanged')}</option>
                            <option value="none">{t('inv.uncategorized')} </option>

                            {categories.map((category) => (
                                <option key={category.id} value={String(category.id)}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="block text-sm font-medium">
                        {t('inv.minimumStock')}
                        <input
                            type="text"
                            inputMode="numeric"
                            placeholder={t('inv.keepUnchanged')}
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

                {error && <Notice error>{error}</Notice>}
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        className={primaryClass}
                        disabled={saving}
                        onClick={() => void handleSave()}
                    >
                        {saving ? t('common.saving') : t('inv.applyToProducts', { count: String(productIds.length) })}
                    </button>
                    <button type="button" className={buttonClass} disabled={saving} onClick={onClose}>
                        {t('common.cancel')}
                    </button>
                </div>
            </fieldset>
        </InventoryDialog>
    );
}
