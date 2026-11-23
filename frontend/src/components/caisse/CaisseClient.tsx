'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, Wallet, CircleCheck } from 'lucide-react';
import PageHead from '@/components/ui/PageHead';
import { pendingSale, retryPendingSale } from '@/lib/api/sales';
import { getActiveSession } from '@/lib/api/caisse';
import OpenSessionForm from './OpenSessionForm';
import CloseSessionForm from './CloseSessionForm';
import ProductPicker from './ProductPicker';
import PaymentForm from './PaymentForm';
import Cart from './Cart';
import SaleSummary from './SaleSummary';
import { buttonClass, money, Notice, panelClass, primaryClass } from './ui';
import type { CaisseSession, Product, CartItem, SaleResult } from './types';

export default function CaisseClient() {
    const [session, setSession] = useState<CaisseSession | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [lastSale, setLastSale] = useState<SaleResult | null>(null);
    const [showSaleSummary, setShowSaleSummary] = useState(false);
    const [busy, setBusy] = useState(false);
    const [refreshError, setRefreshError] = useState('');
    const [paymentPending, setPaymentPending] = useState(false);
    const [reload, setReload] = useState(0);
    const subtotalCents = cart.reduce(
        (sum, item) => sum + Math.round(Number(item.product.selling_price) * 100) * item.quantity,
        0
    );

    useEffect(() => {
        if (!lastSale) return;
        const timeout = window.setTimeout(() => setShowSaleSummary(false), 10_000);
        return () => window.clearTimeout(timeout);
    }, [lastSale]);

    function updatePending() {
        try {
            setPaymentPending(Boolean(pendingSale()));
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Unable to read the pending payment.');
        }
    }

    useEffect(() => {
        let cancelled = false;
        async function load() {
            try {
                const pending = Boolean(pendingSale());
                const active = await getActiveSession();
                if (!cancelled) {
                    setSession(active);
                    setPaymentPending(pending);
                    setError('');
                }
            } catch (error) {
                if (!cancelled) setError(error instanceof Error ? error.message : 'Unable to load the caisse session.');
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        void load();
        return () => {
            cancelled = true;
        };
    }, [reload]);

    async function refreshSession() {
        setBusy(true);
        try {
            setSession(await getActiveSession());
            setRefreshError('');
        } catch {
            setRefreshError('The session balance could not be refreshed. Refresh it before closing the session.');
        } finally {
            setBusy(false);
        }
    }

    async function paymentSucceeded(sale: SaleResult) {
        setLastSale(sale);
        setShowSaleSummary(true);
        setCart([]);
        setPaymentPending(false);
        setRefreshError('');
        try {
            setSession(await getActiveSession());
        } catch {
            setRefreshError(
                'Sale completed, but the balance could not be refreshed. The payment is saved; refresh the balance before closing.'
            );
        }
    }

    async function retryPayment() {
        if (busy) return;
        setBusy(true);
        setRefreshError('');
        try {
            await paymentSucceeded(await retryPendingSale());
        } catch (error) {
            setRefreshError(error instanceof Error ? error.message : 'Unable to confirm payment.');
        } finally {
            updatePending();
            setBusy(false);
        }
    }

    function addProduct(product: Product) {
        if (busy || paymentPending || product.stock_quantity <= 0) return;
        setShowSaleSummary(false);
        setCart((current) => {
            const existing = current.find((item) => item.product.id === product.id);
            if (!existing) return [...current, { product, quantity: 1 }];
            return current.map((item) =>
                item.product.id === product.id
                    ? {
                          product,
                          quantity: Math.min(item.quantity + 1, product.stock_quantity)
                      }
                    : item
            );
        });
    }
    function changeQuantity(id: number, quantity: number) {
        if (!Number.isInteger(quantity) || quantity < 1) return;
        setCart((current) =>
            current.map((item) =>
                item.product.id === id && quantity <= item.product.stock_quantity ? { ...item, quantity } : item
            )
        );
    }
    function opened(active: CaisseSession) {
        setSession(active);
        setCart([]);
        setLastSale(null);
        setRefreshError('');
    }
    function closed(result: CaisseSession) {
        setSession(result);
        setCart([]);
        setLastSale(null);
        setRefreshError('');
    }

    const locked = busy || paymentPending;
    return (
        <div className="space-y-5">
            <PageHead title="Caisse" subtitle="Your point of sale. Manage sales and cash in one place.">
                <Link href="/sales" className={buttonClass}>
                    Sales history
                </Link>
            </PageHead>
            {loading ? (
                <div className={`${panelClass} py-16 text-center text-slate-500`} role="status">
                    Loading caisse…
                </div>
            ) : error ? (
                <Notice error>
                    <p>{error}</p>
                    <button
                        type="button"
                        className={`${buttonClass} mt-3`}
                        onClick={() => {
                            setLoading(true);
                            setReload((value) => value + 1);
                        }}
                    >
                        Retry session
                    </button>
                </Notice>
            ) : (
                <>
                    {paymentPending && (
                        <Notice error>
                            <p className="font-semibold">A payment needs confirmation</p>
                            <p className="mt-1">
                                The last payment response was interrupted. Retry it to confirm the result before
                                starting another sale.
                            </p>
                            <button
                                type="button"
                                className={`${buttonClass} mt-3`}
                                disabled={busy}
                                onClick={retryPayment}
                            >
                                {busy ? 'Confirming…' : 'Retry payment'}
                            </button>
                        </Notice>
                    )}
                    {refreshError && (
                        <Notice error>
                            <p>{refreshError}</p>
                            {!paymentPending && (
                                <button
                                    type="button"
                                    className={`${buttonClass} mt-3`}
                                    disabled={busy}
                                    onClick={refreshSession}
                                >
                                    Refresh balance
                                </button>
                            )}
                        </Notice>
                    )}
                    {lastSale && showSaleSummary && (
                        <SaleSummary sale={lastSale} onDismiss={() => setShowSaleSummary(false)} />
                    )}
                    {!session ? (
                        !paymentPending && <OpenSessionForm onOpened={opened} />
                    ) : !session.is_active ? (
                        <section className={`${panelClass} mx-auto max-w-xl`}>
                            <CircleCheck aria-hidden="true" size={32} className="mb-4 text-emerald-600" />
                            <h2 className="text-xl font-semibold">Session closed</h2>
                            <p className="mt-1 text-sm text-slate-500">Session #{session.id} has been reconciled.</p>
                            <dl className="my-6 space-y-3">
                                {[
                                    ['Expected cash', session.expected_balance],
                                    ['Counted cash', session.closing_balance ?? 0],
                                    ['Difference', session.difference ?? 0]
                                ].map(([label, value]) => (
                                    <div key={label} className="flex justify-between gap-3">
                                        <dt className="text-slate-500">{label}</dt>
                                        <dd className="font-semibold">{money(value)}</dd>
                                    </div>
                                ))}
                            </dl>
                            <button
                                type="button"
                                disabled={locked}
                                className={primaryClass}
                                onClick={() => setSession(null)}
                            >
                                Open a new session
                            </button>
                        </section>
                    ) : (
                        <>
                            <section aria-label="Session overview" className="grid gap-3 sm:grid-cols-3">
                                <div className={panelClass}>
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <Wallet size={17} aria-hidden="true" />
                                        Session #{session.id}
                                        <span className="ml-auto rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                                            Open
                                        </span>
                                    </div>
                                    <p className="mt-3 text-sm font-medium">Ready for sales</p>
                                </div>
                                <div className={panelClass}>
                                    <p className="text-sm text-slate-500">Opening balance</p>
                                    <p className="mt-2 text-xl font-semibold tabular-nums">
                                        {money(session.opening_balance)}
                                    </p>
                                </div>
                                <div className={panelClass}>
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-sm text-slate-500">Expected cash</p>
                                        <button
                                            type="button"
                                            aria-label="Refresh session balance"
                                            disabled={locked}
                                            onClick={refreshSession}
                                            className="rounded p-2 text-slate-400 hover:bg-slate-50 focus-visible:outline-indigo-500 disabled:opacity-40"
                                        >
                                            <RefreshCw size={16} aria-hidden="true" />
                                        </button>
                                    </div>
                                    <p className="mt-1 text-xl font-semibold tabular-nums">
                                        {money(session.expected_balance)}
                                    </p>
                                </div>
                            </section>
                            <fieldset disabled={locked} className="min-w-0" aria-busy={busy}>
                                <legend className="sr-only">Point of sale</legend>
                                <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,400px)]">
                                    <ProductPicker key={lastSale?.id ?? 'initial'} cart={cart} onAdd={addProduct} />
                                    <div className={`${panelClass} min-w-0`}>
                                        <Cart
                                            items={cart}
                                            onQuantity={changeQuantity}
                                            onRemove={(id) =>
                                                setCart((current) => current.filter((item) => item.product.id !== id))
                                            }
                                            onClear={() => setCart([])}
                                        />
                                        {cart.length > 0 && (
                                            <PaymentForm
                                                sessionId={session.id}
                                                items={cart}
                                                totalCents={subtotalCents}
                                                onPaid={paymentSucceeded}
                                                onPayingChange={(value) => {
                                                    setBusy(value);
                                                    if (!value) updatePending();
                                                }}
                                            />
                                        )}
                                        <fieldset disabled={Boolean(refreshError)}>
                                            <legend className="sr-only">Session closing</legend>
                                            <CloseSessionForm
                                                session={session}
                                                hasCart={cart.length > 0}
                                                onClosed={closed}
                                                onBusyChange={setBusy}
                                            />
                                        </fieldset>
                                    </div>
                                </div>
                            </fieldset>
                            {busy && (
                                <p role="status" className="text-sm text-slate-500">
                                    Updating caisse…
                                </p>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
}
