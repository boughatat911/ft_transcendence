'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { parseProductsFile } from '@/lib/import-products';
import { previewProductImport, confirmProductImport } from '@/lib/api/inventory';
import type { ImportProductRow, ImportPreview } from './import-types';
import { InventoryDialog, Notice, buttonClass, primaryClass, inputClass, errorMessage } from './ui';
import { useTranslation } from '@/i18n/TranslationContext';

type PreviewData = {
    rows: ImportProductRow[];
    preview: ImportPreview;
    requestId: string;
};

export default function ImportProductsDialog({
    onClose,
    onImported
}: {
    onClose: () => void;
    onImported: (message: string) => void;
}) {
    const { t } = useTranslation();
    const [data, setData] = useState<PreviewData | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [fileName, setFileName] = useState('');
    const processing = useRef(false);
    const [confirming, setConfirming] = useState(false);
    const [attempted, setAttempted] = useState(false);
    const [completed, setCompleted] = useState(false);

    async function handleFile(event: ChangeEvent<HTMLInputElement>) {
        if (processing.current || attempted || completed) return;

        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) return;

        setData(null);
        setError('');
        setFileName(file.name);

        processing.current = true;
        setBusy(true);

        try {
            const rows = await parseProductsFile(file);
            const preview = await previewProductImport(rows);

            setData({ rows, preview, requestId: crypto.randomUUID() });
        } catch (error) {
            setError(errorMessage(error, t('inv.unableToComplete')));
        } finally {
            processing.current = false;
            setBusy(false);
        }
    }

    async function confirm() {
        if (processing.current || completed || !data?.preview.canImport) return;
        processing.current = true;
        setBusy(true);
        setConfirming(true);
        setAttempted(true);
        setError('');
        let importedCount: number;
        try {
            const result = await confirmProductImport(data.rows, data.requestId);
            importedCount = result.importedCount;
            setCompleted(true);
        } catch (error) {
            setError(errorMessage(error, t('inv.unableToComplete')));
            return;
        } finally {
            processing.current = false;
            setBusy(false);
            setConfirming(false);
        }
        onImported(t('inv.importedSuccessfully', { count: String(importedCount) }));
    }

    return (
        <InventoryDialog title={t('common.importProducts')} busy={busy} onClose={onClose}>
            <div className="space-y-4">
                <p className="text-sm text-slate-500">
                    {t('inv.importIntro')}
                </p>

                <label className="block text-sm font-medium">
                    {t('inv.productsFile')}
                    <input
                        type="file"
                        accept=".json,.csv,application/json,text/csv"
                        disabled={busy || attempted || completed}
                        onChange={(event) => void handleFile(event)}
                        className={inputClass}
                    />
                </label>

                {fileName && <p className="break-all text-sm">{fileName}</p>}

                {busy && <p role="status">{t(confirming ? 'inv.importingProducts' : 'inv.checkingProducts')}</p>}

                {error && <Notice error>{error}</Notice>}
                {attempted && !completed && !busy && (
                    <p className="text-sm text-slate-500">
                        {t('inv.retryHere')}
                    </p>
                )}

                {data && (
                    <>
                        <Notice error={!data.preview.canImport}>
                            {t('inv.importPreviewSummary', {
                                totalRows: String(data.preview.totalRows),
                                validRows: String(data.preview.validRows),
                                invalidRows: String(data.preview.invalidRows),
                            })}
                        </Notice>

                        <ul aria-label={t('inv.importPreview')} className="max-h-64 space-y-3 overflow-y-auto">
                            {data.preview.rows.map((row) => (
                                <li key={row.rowNumber} className="rounded-lg border border-slate-200 p-3">
                                    <p className="break-words font-medium">
                                        {row.rowNumber}. {row.name}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                        {t('inv.importRowMeta', {
                                            category: row.category ?? t('inv.uncategorized'),
                                            stock: String(row.stock_quantity),
                                            minimum: String(row.minimum_stock),
                                        })}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                        {t('inv.importRowPrices', {
                                            purchase: String(row.purchase_price),
                                            selling: String(row.selling_price),
                                            vat: String(row.vat_rate),
                                        })}
                                    </p>
                                    {row.categoryWillBeCreated && (
                                        <p className="break-words text-sm text-indigo-700">
                                            {t('inv.importNewCategory', { category: row.category })}
                                        </p>
                                    )}
                                    {row.description && (
                                        <p className="whitespace-pre-wrap break-words text-sm text-slate-500">
                                            {t('inv.importDescription', { description: row.description })}
                                        </p>
                                    )}
                                    {row.errors.map((message, index) => (
                                        <p key={index} className="break-words text-sm text-red-600">
                                            {message}
                                        </p>
                                    ))}
                                </li>
                            ))}
                        </ul>
                    </>
                )}

                {data && (
                    <button
                        type="button"
                        className={primaryClass}
                        disabled={busy || completed || !data.preview.canImport}
                        onClick={() => void confirm()}
                    >
                        {confirming
                            ? t('inv.importingShort')
                            : completed
                            ? t('inv.importedShort')
                            : attempted
                            ? t('inv.retryImport')
                            : t('inv.importProductsCount', { count: String(data.preview.totalRows) })}
                    </button>
                )}
                <button type="button" disabled={busy} onClick={onClose} className={buttonClass}>
                    {t('common.close')}
                </button>
            </div>
        </InventoryDialog>
    );
}
