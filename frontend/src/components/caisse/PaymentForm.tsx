'use client';

import { useRef, useState, type FormEvent } from 'react';
import { CreditCard, Banknote } from 'lucide-react';
import { createSale } from '@/lib/api/sales';
import type { PaymentMethod, CartItem, SaleResult } from './types';
import { buttonClass, inputClass, money, MoneyInput, Notice, parseCents, primaryClass } from './ui';

type Props = {
    sessionId: number;
    items: CartItem[];
    totalCents: number;
    onPaid: (sale: SaleResult) => Promise<void>;
    onPayingChange: (paying: boolean) => void;
};
export default function PaymentForm({ sessionId, items, totalCents, onPaid, onPayingChange }: Props) {
    const [method, setMethod] = useState<PaymentMethod>('cash');
    const [cashAmount, setCashAmount] = useState('');
    const [discount, setDiscount] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [saving, setSaving] = useState(false);
    const submitting = useRef(false);
    const [error, setError] = useState('');
    const discountCents = parseCents(discount || '0');
    const validDiscount = discountCents !== null && discountCents < totalCents;
    const due = totalCents - (discountCents ?? 0);
    const received = parseCents(cashAmount);
    const validPayment = validDiscount && (method === 'tpe' || (received !== null && received >= due));

    async function submit(event: FormEvent) {
        event.preventDefault();
        if (submitting.current || !validPayment || !items.length) return;
        submitting.current = true;
        setSaving(true);
        setError('');
        onPayingChange(true);
        try {
            const sale = await createSale({
                caisse_session_id: sessionId,
                items: items.map((item) => ({
                    product_id: item.product.id,
                    quantity: item.quantity
                })),
                discount: (discountCents ?? 0) / 100,
                payment_method: method,
                payment_amount: (method === 'cash' ? received! : due) / 100,
                ...(customerName.trim() ? { customer_name: customerName.trim() } : {}),
            });
            await onPaid(sale);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Unable to confirm payment.');
        } finally {
            submitting.current = false;
            setSaving(false);
            onPayingChange(false);
        }
    }
    return (
        <form onSubmit={submit} className="mt-5 border-t border-slate-100 pt-5">
            <fieldset disabled={saving} className="space-y-4">
                <legend className="mb-4 text-base font-semibold">Payment</legend>
                <label htmlFor="customer-name" className="block text-sm font-medium text-slate-700">
                    Customer name (optional)
                    <input
                        id="customer-name"
                        type="text"
                        autoComplete="off"
                        maxLength={150}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Walk-in customer"
                        className={inputClass}
                    />
                </label>
                <div className="flex justify-between text-sm text-slate-500">
                    <span>Subtotal</span>
                    <span>{money(totalCents / 100)}</span>
                </div>
                <MoneyInput
                    id="sale-discount"
                    label="Discount (MAD)"
                    value={discount}
                    onChange={(value) => {
                        setDiscount(value);
                        setError('');
                    }}
                />
                {!validDiscount && (
                    <p role="alert" className="text-sm text-rose-600">
                        Discount must be smaller than the subtotal. The total must be at least 0.01 MAD.
                    </p>
                )}
                <fieldset>
                    <legend className="mb-2 text-sm font-medium text-slate-700">Payment method</legend>
                    <div className="grid grid-cols-2 gap-2">
                        {(['cash', 'tpe'] as const).map((value) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={method === value}
                                onClick={() => {
                                    setMethod(value);
                                    setError('');
                                }}
                                className={`${buttonClass} ${
                                    method === value ? '!border-indigo-300 !bg-indigo-50 !text-indigo-700' : ''
                                }`}
                            >
                                {value === 'cash' ? (
                                    <Banknote size={18} aria-hidden="true" />
                                ) : (
                                    <CreditCard size={18} aria-hidden="true" />
                                )}
                                {value === 'cash' ? 'Cash' : 'TPE'}
                            </button>
                        ))}
                    </div>
                </fieldset>
                {method === 'cash' ? (
                    <>
                        <MoneyInput
                            id="cash-amount"
                            label="Amount received (MAD)"
                            required
                            value={cashAmount}
                            onChange={(value) => {
                                setCashAmount(value);
                                setError('');
                            }}
                        />
                        <button
                            type="button"
                            className="min-h-11 text-sm font-medium text-indigo-600 disabled:opacity-40"
                            disabled={!validDiscount}
                            onClick={() => {
                                setCashAmount((due / 100).toFixed(2));
                                setError('');
                            }}
                        >
                            Use exact amount
                        </button>
                        {received !== null && received < due && (
                            <p className="text-sm text-amber-700">Amount received is less than the total.</p>
                        )}
                    </>
                ) : (
                    <p className="text-xs leading-relaxed text-slate-500">
                        Confirm only after the payment is approved on your card terminal. This records the payment in
                        SellerFlow.
                    </p>
                )}
                <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex justify-between gap-2 text-lg font-bold">
                        <span>Total to pay</span>
                        <span>{validDiscount ? money(due / 100) : '—'}</span>
                    </div>
                    {method === 'cash' && validPayment && (
                        <div className="mt-2 flex justify-between text-sm text-emerald-700">
                            <span>Change</span>
                            <span>{money(((received ?? 0) - due) / 100)}</span>
                        </div>
                    )}
                </div>
                {error && <Notice error>{error}</Notice>}
                <button
                    type="submit"
                    disabled={saving || !validPayment || !items.length}
                    className={`${primaryClass} w-full`}
                >
                    {saving ? 'Saving payment…' : 'Confirm payment'}
                </button>
            </fieldset>
        </form>
    );
}
