'use client';

import type { PaymentMethod, CartItem, SaleResult } from './types';
import { createSale } from '@/lib/api/sales';
type PaymentFormProps = {
    sessionId: number;
    items: CartItem[];
    totalCents: number;
    onPaid: (sale: SaleResult) => Promise<void>;
    onPayingChange: (isPaying: boolean) => void;
};
import { useState, type FormEvent } from 'react';
export default function PaymentForm({ sessionId, items, totalCents, onPaid, onPayingChange }: PaymentFormProps) {
    const [method, setMethod] = useState<PaymentMethod>('cash');
    const [cashAmount, setCashAmount] = useState('');
    const [discountInput, setDiscountInput] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const enteredAmount = Number(cashAmount);

    const validCash = /^\d+(\.\d{1,2})?$/.test(cashAmount) && Number.isFinite(enteredAmount) && enteredAmount >= 0;

    const receivedCents = validCash ? Math.round(enteredAmount * 100) : 0;
    const discountAmount = discountInput.trim() === '' ? 0 : Number(discountInput);

    const discountCents = Math.round(discountAmount * 100);

    const validDiscount =
        Number.isFinite(discountAmount) &&
        discountAmount >= 0 &&
        discountAmount === Number(discountAmount.toFixed(2)) &&
        discountCents < totalCents;

    const amountDueCents = totalCents - discountCents;
    const changeCents = Math.max(receivedCents - amountDueCents, 0);
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) return;

        setError(null);

        if (items.length === 0) {
            setError('Your cart is empty.');
            return;
        }
        if (!validDiscount) {
            setError('Enter a valid discount.');
            return;
        }

        if (method === 'cash' && (!validCash || receivedCents < amountDueCents)) {
            setError('Enter enough cash to cover the total.');
            return;
        }

        const paymentAmount = method === 'cash' ? enteredAmount : amountDueCents / 100;

        setSaving(true);
        onPayingChange(true);

        try {
            const sale = await createSale({
                caisse_session_id: sessionId,
                items: items.map((item) => ({
                    product_id: item.product.id,
                    quantity: item.quantity
                })),
                discount: discountAmount,
                payment_method: method,
                payment_amount: paymentAmount
            });

            await onPaid(sale);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Unable to confirm payment.');
        } finally {
            setSaving(false);
            onPayingChange(false);
        }
    }
    return (
        <form onSubmit={handleSubmit}>
            <fieldset disabled={saving}>
                <h2>Payment</h2>
                <label htmlFor="sale-discount">Discount (MAD)</label>

                <input
                    id="sale-discount"
                    type="text"
                    inputMode="decimal"
                    value={discountInput}
                    onChange={(event) => {
                        const value = event.target.value.replace(',', '.');

                        if (/^\d*(\.\d{0,2})?$/.test(value)) {
                            setDiscountInput(value);
                            setError(null);
                        }
                    }}
                    placeholder="0.00"
                    className="block my-2 rounded border bg-white px-3 py-2"
                />

                {!validDiscount && <p>Enter a discount smaller than the subtotal, with at most two decimals.</p>}
                <p>Subtotal: {(totalCents / 100).toFixed(2)} MAD</p>
                {validDiscount && <p>Total to pay: {(amountDueCents / 100).toFixed(2)} MAD</p>}

                <label htmlFor="payment-method">Payment method</label>

                <select
                    id="payment-method"
                    value={method}
                    onChange={(event) => {
                        const value = event.target.value;

                        if (value === 'cash' || value === 'tpe') {
                            setMethod(value);
                        }
                    }}
                    className="block my-2 rounded border bg-white px-3 py-2"
                >
                    <option value="cash">Cash</option>
                    <option value="tpe">TPE</option>
                </select>

                {method === 'cash' ? (
                    <div>
                        <label htmlFor="cash-amount">Amount received (MAD)</label>

                        <input
                            id="cash-amount"
                            type="text"
                            inputMode="decimal"
                            // min="0"
                            // step="0.01"
                            value={cashAmount}
                            onChange={(event) => {
                                const value = event.target.value.replace(',', '.');

                                if (/^\d*(\.\d{0,2})?$/.test(value)) {
                                    setCashAmount(value);
                                    setError(null);
                                }
                            }}
                            className="block my-2 rounded border bg-white px-3 py-2"
                        />

                        {validDiscount && validCash && receivedCents < amountDueCents && (
                            <p>Amount received is less than the total.</p>
                        )}

                        {validDiscount && validCash && receivedCents >= amountDueCents && (
                            <p>Change: {(changeCents / 100).toFixed(2)} MAD</p>
                        )}
                    </div>
                ) : (
                    validDiscount && <p>TPE amount: {(amountDueCents / 100).toFixed(2)} MAD</p>
                )}
                {error && <p role="alert">{error}</p>}

                <button
                    type="submit"
                    disabled={saving || items.length === 0}
                    className="mt-3 rounded border px-4 py-2 disabled:opacity-40"
                >
                    {saving ? 'Saving...' : 'Confirm payment'}
                </button>
            </fieldset>
        </form>
    );
}
