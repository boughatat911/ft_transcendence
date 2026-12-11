'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, Wallet, CircleCheck, DollarSign, Banknote } from 'lucide-react';
import PageHead from '@/components/ui/PageHead';
import StatisticCard from '@/components/sales/StatisticCard';
import { pendingSale, retryPendingSale } from '@/lib/api/sales';
import { getActiveSession } from '@/lib/api/caisse';
import { BouncingDots } from '@/components/loading-ui/bouncing-dots';
import OpenSessionForm from './OpenSessionForm';
import CloseSessionForm from './CloseSessionForm';
import ProductPicker from './ProductPicker';
import PaymentForm from './PaymentForm';
import Cart from './Cart';
import { useToast } from '@/components/ui/ToastProvider';
import { buttonClass, money, Notice, panelClass, primaryClass } from './ui';
import type { CaisseSession, Product, CartItem, SaleResult } from './types';
import { ApiError } from '@/lib/api/client';
import AccessDenied from '@/components/shared/AccessDenied';
import { useTranslation } from '@/i18n/TranslationContext';

export default function CaisseClient() {
    const { t, locale } = useTranslation();
    const localeMap: Record<string, string> = { en: 'en-US', fr: 'fr-FR', es: 'es-ES' };
    const intlLocale = localeMap[locale] || 'en-US';
    const [session, setSession] = useState<CaisseSession | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const { toast } = useToast();
    const [lastSale, setLastSale] = useState<SaleResult | null>(null);
    const [busy, setBusy] = useState(false);
    const [refreshError, setRefreshError] = useState('');
    const [paymentPending, setPaymentPending] = useState(false);
    const [reload, setReload] = useState(0);
    const [accessDenied, setAccessDenied] = useState(false);
    const subtotalCents = cart.reduce(
        (sum, item) => sum + Math.round(Number(item.product.selling_price) * 100) * item.quantity,
        0
    );

    function updatePending() {
        try {
            setPaymentPending(Boolean(pendingSale()));
        } catch (error) {
            setError(error instanceof Error ? error.message : t('caisseSales.unableReadPending'));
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
                    setAccessDenied(false);
                }
            } catch (error) {
                if (!cancelled) {
                    if (error instanceof ApiError && error.status === 403) {
                        setAccessDenied(true);
                    } else {
                        setError(error instanceof Error ? error.message : t('caisseSales.unableLoadSession'));
                    }
                }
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
            setRefreshError(t('caisseSales.balanceRefreshFailed'));
        } finally {
            setBusy(false);
        }
    }

    async function paymentSucceeded(sale: SaleResult) {
        setLastSale(sale);
        toast(`${t('caisse.saleCompleted')} · ${sale.receipt_number}`, 'success');
        setCart([]);
        setPaymentPending(false);
        setRefreshError('');
        try {
            setSession(await getActiveSession());
        } catch {
            setRefreshError(t('caisseSales.saleCompletedBalanceFailed'));
        }
    }

    async function retryPayment() {
        if (busy) return;
        setBusy(true);
        setRefreshError('');
        try {
            await paymentSucceeded(await retryPendingSale());
        } catch (error) {
            setRefreshError(error instanceof Error ? error.message : t('caisseSales.unableConfirmPayment'));
        } finally {
            updatePending();
            setBusy(false);
        }
    }

    function addProduct(product: Product) {
        if (busy || paymentPending || product.stock_quantity <= 0) return;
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
    if (!loading && accessDenied) {
        return <AccessDenied message={t('caisse.noPermission')} />;
    }
    return (
        <div className="space-y-5">
            <PageHead title={t('caisse.title')}>
                <Link href="/sales" className={buttonClass}>
                    {t('caisseSales.salesHistory')}
                </Link>
            </PageHead>
            {loading ? (
                <div className={`${panelClass} py-16 text-center text-slate-500`} role="status">
                    <BouncingDots className="w-16 text-indigo-600" />
                    <p className="mt-4 text-xs font-medium text-slate-400">{t('caisseSales.loadingCaisse')}</p>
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
                        {t('caisseSales.retrySession')}
                    </button>
                </Notice>
            ) : (
                <>
                    {paymentPending && (
                        <Notice error>
                            <p className="font-semibold">{t('caisseSales.paymentNeedsConfirmation')}</p>
                            <p className="mt-1">{t('caisseSales.lastPaymentInterrupted')}</p>
                            <button
                                type="button"
                                className={`${buttonClass} mt-3`}
                                disabled={busy}
                                onClick={retryPayment}
                            >
                                {busy ? t('caisseSales.confirming') : t('caisseSales.retryPayment')}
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
                                    {t('caisseSales.refreshBalance')}
                                </button>
                            )}
                        </Notice>
                    )}
                    {!session ? (
                        !paymentPending && <OpenSessionForm onOpened={opened} />
                    ) : !session.is_active ? (
                        <section className={`${panelClass} mx-auto max-w-xl`}>
                            <CircleCheck aria-hidden="true" size={32} className="mb-4 text-emerald-600" />
                            <h2 className="text-xl font-semibold">{t('caisseSales.sessionClosed')}</h2>
                            <p className="mt-1 text-sm text-slate-500">{t('caisseSales.sessionReconciled', { sessionId: session.id })}</p>
                            <dl className="my-6 space-y-3">
                                {[
                                    [t('caisseSales.expectedCash'), session.expected_balance],
                                    [t('caisseSales.countedCashLabel'), session.closing_balance ?? 0],
                                    [t('caisseSales.difference'), session.difference ?? 0]
                                ].map(([label, value]) => (
                                    <div key={label} className="flex justify-between gap-3">
                                        <dt className="text-slate-500">{label}</dt>
                                        <dd className="font-semibold">{money(value, locale)}</dd>
                                    </div>
                                ))}
                            </dl>
                            <button
                                type="button"
                                disabled={locked}
                                className={primaryClass}
                                onClick={() => setSession(null)}
                            >
                                {t('caisseSales.openNewSession')}
                            </button>
                        </section>
                    ) : (
                        <>
                            <section aria-label={t('caisseSales.ariaSessionOverview')} className="grid gap-4 sm:grid-cols-3">
                                <StatisticCard
                                    title={t('caisseSales.caisseSession')}
                                    value={t('caisseSales.open')}
                                    foot={t('caisseSales.readyForSales')}
                                    tone="emerald"
                                    icon={<Wallet aria-hidden="true" className="h-4 w-4 stroke-[1.9]" />}
                                    locale={intlLocale}
                                />
                                <StatisticCard
                                    title={t('caisseSales.openingBalanceLabel')}
                                    value={session.opening_balance}
                                    currency="MAD"
                                    foot={t('caisseSales.cashAtSessionOpening')}
                                    tone="indigo"
                                    icon={<DollarSign aria-hidden="true" className="h-4 w-4 stroke-[1.9]" />}
                                    locale={intlLocale}
                                />
                                <StatisticCard
                                    title={t('caisseSales.expectedCashLabel')}
                                    value={session.expected_balance}
                                    currency="MAD"
                                    foot={t('caisseSales.expectedCashInDrawer')}
                                    tone="emerald"
                                    icon={<Banknote aria-hidden="true" className="h-4 w-4 stroke-[1.9]" />}
                                    locale={intlLocale}
                                    action={
                                        <button
                                            type="button"
                                            aria-label={t('caisseSales.ariaRefreshBalance')}
                                            disabled={locked}
                                            onClick={refreshSession}
                                            className="rounded p-2 text-slate-400 hover:bg-slate-50 focus-visible:outline-indigo-500 disabled:opacity-40"
                                        >
                                            <RefreshCw size={16} aria-hidden="true" />
                                        </button>
                                    }
                                />
                            </section>
                            <fieldset disabled={locked} className="min-w-0" aria-busy={busy}>
                                <legend className="sr-only">{t('caisseSales.pointOfSale')}</legend>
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
                                            <legend className="sr-only">{t('caisseSales.sessionClosing')}</legend>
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
                                    {t('caisseSales.updatingCaisse')}
                                </p>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
}
