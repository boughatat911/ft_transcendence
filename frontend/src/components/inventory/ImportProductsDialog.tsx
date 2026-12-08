'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { parseProductsFile } from '@/lib/import-products';
import { previewProductImport, confirmProductImport } from '@/lib/api/inventory';
import type { ImportProductRow, ImportPreview } from './import-types';
import { InventoryDialog, Notice, buttonClass, primaryClass, inputClass, errorMessage } from './ui';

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
            setError(errorMessage(error));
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
            setError(errorMessage(error));
            return;
        } finally {
            processing.current = false;
            setBusy(false);
            setConfirming(false);
        }
        onImported(`${importedCount} products imported successfully.`);
    }

    return (
        <InventoryDialog title="Import products" busy={busy} onClose={onClose}>
            <div className="space-y-4">
                <p className="text-sm text-slate-500">
                    Choose a JSON or CSV file. Maximum 2 MB and 500 products. This creates new products.
                    Category and description are optional. Missing categories will be created when you confirm.
                    If VAT is omitted, 20% is used. Preview does not save products.
                </p>

                <label className="block text-sm font-medium">
                    Products file
                    <input
                        type="file"
                        accept=".json,.csv,application/json,text/csv"
                        disabled={busy || attempted || completed}
                        onChange={(event) => void handleFile(event)}
                        className={inputClass}
                    />
                </label>

                {fileName && <p className="break-all text-sm">{fileName}</p>}

                {busy && <p role="status">{confirming ? 'Importing products…' : 'Checking products…'}</p>}

                {error && <Notice error>{error}</Notice>}
                {attempted && !completed && !busy && (
                    <p className="text-sm text-slate-500">
                        Retry here with the same file before closing this dialog. The same request will not import
                        products twice, even if its first response was lost.
                    </p>
                )}

                {data && (
                    <>
                        <Notice error={!data.preview.canImport}>
                            {data.preview.totalRows} products: {data.preview.validRows} valid,{' '}
                            {data.preview.invalidRows} invalid.
                        </Notice>

                        <ul aria-label="Import preview" className="max-h-64 space-y-3 overflow-y-auto">
                            {data.preview.rows.map((row) => (
                                <li key={row.rowNumber} className="rounded-lg border border-slate-200 p-3">
                                    <p className="break-words font-medium">
                                        {row.rowNumber}. {row.name}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                        Category: {row.category || 'Uncategorized'}
                                        {' · '}Stock: {row.stock_quantity}
                                        {' · '}Minimum stock: {row.minimum_stock}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                        Purchase: {row.purchase_price} MAD
                                        {' · '}Selling: {row.selling_price} MAD
                                        {' · '}VAT: {row.vat_rate}%
                                    </p>
                                    {row.categoryWillBeCreated && (
                                        <p className="break-words text-sm text-indigo-700">
                                            New category will be created: {row.category}
                                        </p>
                                    )}
                                    {row.description && (
                                        <p className="whitespace-pre-wrap break-words text-sm text-slate-500">
                                            Description: {row.description}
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
                            ? 'Importing…'
                            : completed
                            ? 'Imported'
                            : attempted
                            ? 'Retry import'
                            : `Import ${data.preview.totalRows} products`}
                    </button>
                )}
                <button type="button" disabled={busy} onClick={onClose} className={buttonClass}>
                    Close
                </button>
            </div>
        </InventoryDialog>
    );
}
