import { CircleCheck, X } from 'lucide-react';
import type { SaleResult } from './types';

type Props = {
    sale: SaleResult;
    onDismiss: () => void;
};

export default function SaleSummary({ sale, onDismiss }: Props) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-emerald-800">
            <CircleCheck className="shrink-0 text-emerald-600" size={20} aria-hidden="true" />
            <p role="status" className="min-w-0 flex-1 break-words text-sm font-medium">
                Sale completed successfully · {sale.receipt_number}
            </p>
            <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss sale confirmation"
                className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
                <X size={18} aria-hidden="true" />
            </button>
        </div>
    );
}
