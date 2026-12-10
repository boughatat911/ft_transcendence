'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError } from '@/lib/api/client';
import { createAdjustment, getInventoryProduct, getStockMovements } from '@/lib/api/inventory';
import type { Product, StockMovement } from './types';
import { buttonClass, errorMessage, inputClass, InventoryDialog, Notice, primaryClass } from './ui';

type Props = {
    productId: number;
    onChanged: (message: string) => void;
    onClose: () => void;
};
export default function StockPanel({ productId, onChanged, onClose }: Props) {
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
                if (!cancelled) setLoadError(errorMessage(error));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        void load();
        return () => {
            cancelled = true;
        };
    }, [productId, reload]);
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
        onChanged('Stock adjustment saved.');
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
            if (error instanceof ApiError && error.status >= 400 && error.status < 500) setError(errorMessage(error));
            else {
                // The API does not deduplicate adjustments. Read back; never blindly replay.
                const rows = await getStockMovements(productId).catch(() => null);
                if (rows?.some((row) => row.reference_id === reference)) saved();
                else {
                    setUncertain(reference);
                    setError(
                        'The adjustment result is unknown. Refresh history and reconcile the stock before entering another adjustment. Do not repeat this request automatically.'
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
        <InventoryDialog title={product ? `Stock · ${product.name}` : 'Stock movements'} busy={busy} onClose={onClose}>
            <div className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-slate-500">Changes recorded for this product.</p>
                    <button
                        type="button"
                        className={buttonClass}
                        disabled={loading || busy}
                        onClick={() => setReload((value) => value + 1)}
                    >
                        Refresh history
                    </button>
                </div>
                {loading ? (
                    <p role="status" className="py-5 text-slate-500">
                        Loading stock history…
                    </p>
                ) : loadError ? (
                    <Notice error>{loadError}</Notice>
                ) : (
                    product && (
                        <>
                            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
                                <div>
                                    <p className="text-xs text-slate-500">Current stock</p>
                                    <p className="mt-1 text-xl font-semibold">{product.stock_quantity} units</p>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">Minimum stock</p>
                                    <p className="mt-1 text-xl font-semibold">{product.minimum_stock} units</p>
                                </div>
                            </div>
                            {error && <Notice error>{error}</Notice>}
                            {uncertain ? (
                                <div className="space-y-3 rounded-xl border border-amber-200 p-4">
                                    <p className="break-all text-xs text-slate-500">
                                        Adjustment reference: {uncertain}
                                    </p>
                                    <p className="text-sm">
                                        {recovered
                                            ? 'This adjustment is now visible in history. It was saved successfully.'
                                            : 'Review the history and current stock. A delayed request may still complete; do not make the same adjustment twice.'}
                                    </p>
                                    <button
                                        type="button"
                                        className={buttonClass}
                                        onClick={() => {
                                            setUncertain('');
                                            setQuantity('');
                                            setNote('');
                                            setError('');
                                            onChanged('Inventory refreshed after stock reconciliation.');
                                        }}
                                    >
                                        {recovered ? 'Continue' : 'I have reconciled the stock'}
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={submit}>
                                    <fieldset disabled={busy} className="space-y-4">
                                        <legend className="mb-3 font-semibold">Adjust stock</legend>
                                        <label className="block text-sm font-medium">
                                            Quantity change (+ / −)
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
                                                placeholder="e.g. 5 or -2"
                                                className={inputClass}
                                            />
                                        </label>
                                        <p className="text-xs text-slate-500">
                                            Enter a change, not the final stock count. Use a negative number to remove
                                            units.
                                        </p>
                                        <label className="block text-sm font-medium">
                                            Reason
                                            <textarea
                                                required
                                                maxLength={1000}
                                                rows={2}
                                                value={note}
                                                onChange={(event) => setNote(event.target.value)}
                                                placeholder="e.g. Stock count correction"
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
                                                Estimated stock after adjustment:{' '}
                                                {Number.isFinite(nextStock) ? nextStock : ' '}
                                            </p>
                                        )}
                                        <button className={primaryClass} disabled={busy || !valid}>
                                            {busy ? 'Saving…' : 'Apply adjustment'}
                                        </button>
                                    </fieldset>
                                </form>
                            )}
                            <section aria-labelledby="movement-history">
                                <h3 id="movement-history" className="mb-3 font-semibold">
                                    Movement history{' '}
                                    <span className="text-sm font-normal text-slate-400">({movements.length})</span>
                                </h3>
                                {movements.length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-slate-200 p-5 text-sm text-slate-500">
                                        No movements yet. Opening stock is set when a product is created.
                                    </p>
                                ) : (
                                    <ul
                                        className="max-h-80 space-y-3 overflow-y-auto"
                                        tabIndex={0}
                                        aria-label="Stock movements"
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
                                                            Reference: {movement.reference_id}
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
                        Done
                    </button>
                </div>
            </div>
        </InventoryDialog>
    );
}
