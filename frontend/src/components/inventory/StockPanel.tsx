'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError } from '@/lib/api/client';
import { createAdjustment, getInventoryProduct, getStockMovements } from '@/lib/api/inventory';
import type { Product, StockMovement } from './types';
import { buttonClass, errorMessage, inputClass, InventoryDialog, Notice, primaryClass } from './ui';
import { useTranslation } from '@/i18n/TranslationContext';

type Props = {
    productId: number;
    onChanged: (message: string) => void;
    onClose: () => void;
};
export default function StockPanel({ productId, onChanged, onClose }: Props) {
    const { t } = useTranslation();
    const [product, setProduct] = useState<Product | null>(null);
    const [movements, setMovements] = useState<StockMovement[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [reload, setReload] = useState(0);
    const [quantity, setQuantity] = useState('');
    const [note, setNote] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [uncertain, setUncertain] = useState('');
    const submitting = useRef(false);
    useEffect(() => {
        let cancelled = false;
        async function load() {
            setLoading(true);
            setLoadError('');
            try {
                const [item, rows] = await Promise.all([getInventoryProduct(productId), getStockMovements(productId)]);
                if (!cancelled) {
                    setProduct(item);
                    setMovements(rows);
                }
            } catch (error) {
                if (!cancelled) setLoadError(errorMessage(error, t('inv.unableToComplete')));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        void load();
        return () => {
            cancelled = true;
        };
    }, [productId, reload, t]);
    const delta = Number(quantity);
    const nextStock = product ? product.stock_quantity + delta : 0;
    const valid =
        /^-?\d+$/.test(quantity) &&
        Number.isSafeInteger(delta) &&
        delta !== 0 &&
        Math.abs(delta) <= 2147483647 &&
        nextStock >= 0 &&
        nextStock <= 2147483647 &&
        note.trim().length > 0;
    function saved() {
        setQuantity('');
        setNote('');
        setError('');
        setUncertain('');
        setReload((value) => value + 1);
        onChanged(t('inv.stockAdjustmentSaved'));
    }
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (submitting.current || !valid || uncertain || loading || loadError) return;
        submitting.current = true;
        setBusy(true);
        setError('');
        const reference = crypto.randomUUID();
        try {
            await createAdjustment(productId, delta, note.trim(), reference);
            saved();
        } catch (error) {
            if (error instanceof ApiError && error.status >= 400 && error.status < 500) setError(errorMessage(error, t('inv.unableToComplete')));
            else {
                // The API does not deduplicate adjustments. Read back; never blindly replay.
                const rows = await getStockMovements(productId).catch(() => null);
                if (rows?.some((row) => row.reference_id === reference)) saved();
                else {
                    setUncertain(reference);
                    setError(
                        t('inv.adjustmentUnknown')
                    );
                    setReload((value) => value + 1);
                }
            }
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }
    const recovered = uncertain && movements.some((row) => row.reference_id === uncertain);
    return (
        <InventoryDialog title={product ? t('inv.stockTitle', { name: product.name }) : t('inv.stockMovementsTitle')} busy={busy} onClose={onClose}>
            <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-slate-500">{t('inv.changesRecorded')}</p>
                    <button
                        type="button"
                        className={buttonClass}
                        disabled={loading || busy}
                        onClick={() => setReload((value) => value + 1)}
                    >
                        {t('inv.refreshHistory')}
                    </button>
                </div>
                {loading ? (
                    <p role="status" className="py-5 text-slate-500">
                        {t('inv.loadingStockHistory')}
                    </p>
                ) : loadError ? (
                    <Notice error>{loadError}</Notice>
                ) : (
                    product && (
                        <>
                            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
                                <div>
                                    <p className="text-xs text-slate-500">{t('inv.currentStock')}</p>
                                    <p className="mt-1 text-xl font-semibold">{t('inv.units', { count: String(product.stock_quantity) })}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">{t('inv.minimumStock')}</p>
                                    <p className="mt-1 text-xl font-semibold">{t('inv.units', { count: String(product.minimum_stock) })}</p>
                                </div>
                            </div>
                            {error && <Notice error>{error}</Notice>}
                            {uncertain ? (
                                <div className="space-y-3 rounded-xl border border-amber-200 p-4">
                                    <p className="break-all text-xs text-slate-500">
                                        {t('inv.adjustmentReference', { reference: uncertain })}
                                    </p>
                                    <p className="text-sm">
                                        {recovered
                                            ? t('inv.adjustmentSaved')
                                            : t('inv.adjustmentReview')}
                                    </p>
                                    <button
                                        type="button"
                                        className={buttonClass}
                                        onClick={() => {
                                            setUncertain('');
                                            setQuantity('');
                                            setNote('');
                                            setError('');
                                            onChanged(t('inv.inventoryRefreshed'));
                                        }}
                                    >
                                        {recovered ? t('inv.continueBtn') : t('inv.reconciledStock')}
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={submit}>
                                    <fieldset disabled={busy} className="space-y-4">
                                        <legend className="mb-3 font-semibold">{t('inv.adjustStock')}</legend>
                                        <label className="block text-sm font-medium">
                                            {t('inv.quantityChange')}
                                            <input
                                                required
                                                type="number"
                                                step="1"
                                                min="-2147483647"
                                                max="2147483647"
                                                value={quantity}
                                                onChange={(event) => {
                                                    setQuantity(event.target.value);
                                                    setError('');
                                                }}
                                                placeholder={t('inv.quantityChangePlaceholder')}
                                                className={inputClass}
                                            />
                                        </label>
                                        <p className="text-xs text-slate-500">
                                            {t('inv.quantityChangeHint')}
                                        </p>
                                        <label className="block text-sm font-medium">
                                            {t('inv.reason')}
                                            <textarea
                                                required
                                                maxLength={1000}
                                                rows={2}
                                                value={note}
                                                onChange={(event) => setNote(event.target.value)}
                                                placeholder={t('inv.reasonPlaceholder')}
                                                className={inputClass}
                                            />
                                        </label>
                                        {quantity && (
                                            <p
                                                className={`text-sm ${
                                                    nextStock < 0 || !Number.isSafeInteger(delta)
                                                        ? 'text-rose-600'
                                                        : 'text-slate-600'
                                                }`}
                                            >
                                                {t('inv.estimatedStock', { stock: Number.isFinite(nextStock) ? String(nextStock) : ' ' })}
                                            </p>
                                        )}
                                        <button className={primaryClass} disabled={busy || !valid}>
                                            {busy ? t('common.saving') : t('inv.applyAdjustment')}
                                        </button>
                                    </fieldset>
                                </form>
                            )}
                            <section aria-labelledby="movement-history">
                                <h3 id="movement-history" className="mb-3 font-semibold">
                                    {t('inv.movementHistory')}
                                    <span className="text-sm font-normal text-slate-400">
                                        {t('inv.movementHistoryCount', { count: String(movements.length) })}
                                    </span>
                                </h3>
                                {movements.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-slate-200 p-5 text-sm text-slate-500">
                                        {t('inv.noMovements')}
                                    </p>
                                ) : (
                                    <ul
                                        className="max-h-80 space-y-3 overflow-y-auto"
                                        tabIndex={0}
                                        aria-label={t('inv.stockMovements')}
                                    >
                                        {movements.map((movement) => {
                                            const change =
                                                movement.type === 'sale' ? -movement.quantity : movement.quantity;
                                            return (
                                                <li
                                                    key={movement.id}
                                                    className="rounded-xl border border-slate-200 p-3"
                                                >
                                                    <div className="flex justify-between gap-3">
                                                        <span className="font-medium capitalize">{movement.type}</span>
                                                        <span
                                                            className={`font-semibold tabular-nums ${
                                                                change > 0 ? 'text-emerald-700' : 'text-rose-700'
                                                            }`}
                                                        >
                                                            {change > 0 ? '+' : ''}
                                                            {change}
                                                        </span>
                                                    </div>
                                                    <time
                                                        className="mt-1 block text-xs text-slate-400"
                                                        dateTime={movement.created_at}
                                                    >
                                                        {new Date(movement.created_at).toLocaleString()}
                                                    </time>
                                                    {movement.note && (
                                                        <p className="mt-2 break-words text-sm text-slate-600">
                                                            {movement.note}
                                                        </p>
                                                    )}
                                                    {movement.reference_id && (
                                                        <p className="mt-1 break-all text-xs text-slate-400">
                                                            {t('inv.referenceLabel', { reference: movement.reference_id })}
                                                        </p>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </section>
                        </>
                    )
                )}
                <div className="flex justify-end border-t border-slate-100 pt-4">
                    <button type="button" disabled={busy} className={buttonClass} onClick={onClose}>
                        {t('inv.done')}
                    </button>
                </div>
            </div>
        </InventoryDialog>
    );
}
