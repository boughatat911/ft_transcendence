import { CircleCheck } from 'lucide-react';
import Link from 'next/link';
import type { SaleResult } from './types';
import { money } from './ui';

export default function SaleSummary({ sale }: { sale: SaleResult }) {
    return (
        <section role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-start gap-3">
                <CircleCheck className="shrink-0 text-emerald-600" size={22} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                    <h2 className="font-semibold text-emerald-900">Sale completed: {sale.receipt_number}</h2>
                    <p className="mt-1 text-sm text-emerald-800">Payment saved. Your next sale is ready.</p>
                    <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div>
                            <dt className="text-emerald-700">Total</dt>
                            <dd className="font-semibold">{money(sale.total)}</dd>
                        </div>
                        <div>
                            <dt className="text-emerald-700">Method</dt>
                            <dd className="font-semibold">{sale.payment_method === 'cash' ? 'Cash' : 'TPE'}</dd>
                        </div>
                        <div>
                            <dt className="text-emerald-700">Received</dt>
                            <dd className="font-semibold">{money(sale.payment_amount)}</dd>
                        </div>
                        <div>
                            <dt className="text-emerald-700">Change</dt>
                            <dd className="font-semibold">{money(sale.change)}</dd>
                        </div>
                    </dl>
                    <Link
                        href="/sales"
                        className="mt-4 inline-block py-2 text-sm font-medium text-emerald-800 underline underline-offset-4"
                    >
                        View sales
                    </Link>
                </div>
            </div>
        </section>
    );
}
