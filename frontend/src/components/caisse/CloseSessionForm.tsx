'use client';

import { useRef, useState, type FormEvent } from 'react';
import { closeSession, getSession } from '@/lib/api/caisse';
import type { CaisseSession } from './types';
import { buttonClass, money, MoneyInput, Notice, parseCents } from './ui';
import { useTranslation } from '@/i18n/TranslationContext';

type Props = {
    session: CaisseSession;
    onClosed: (session: CaisseSession) => void;
    onBusyChange: (busy: boolean) => void;
    hasCart: boolean;
};
export default function CloseSessionForm({ session, onClosed, onBusyChange, hasCart }: Props) {
    const { t, locale } = useTranslation();
    const [amount, setAmount] = useState('');
    const [confirming, setConfirming] = useState(false);
    const [saving, setSaving] = useState(false);
    const submitting = useRef(false);
    const [error, setError] = useState('');
    const counted = parseCents(amount);
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (submitting.current || counted === null || hasCart) return;
        if (!confirming) {
            setConfirming(true);
            return;
        }
        submitting.current = true;
        setSaving(true);
        onBusyChange(true);
        setError('');
        try {
            onClosed(await closeSession(session.id, counted / 100));
        } catch (error) {
            const current = await getSession(session.id).catch(() => null);
            if (current && !current.is_active) onClosed(current);
            else setError(error instanceof Error ? error.message : t('caisseSales.unableToCloseSession'));
        } finally {
            submitting.current = false;
            setSaving(false);
            onBusyChange(false);
        }
    }
    return (
        <details className="mt-6 border-t border-slate-100 pt-5">
            <summary className="cursor-pointer py-2 text-sm font-medium text-slate-600">{t('caisseSales.closeCaisseSession')}</summary>
            <p className="my-3 text-xs leading-relaxed text-slate-500">
                {t('caisseSales.countOnlyCash')}
            </p>
            {hasCart && (
                <p className="mb-3 text-sm text-amber-700">{t('caisseSales.completeOrClearCart')}</p>
            )}
            <form onSubmit={submit}>
                <fieldset disabled={saving || hasCart} className="space-y-4">
                    <MoneyInput
                        id="closing-balance"
                        label={t('caisseSales.countedCash')}
                        required
                        value={amount}
                        onChange={(value) => {
                            setAmount(value);
                            setConfirming(false);
                            setError('');
                        }}
                    />
                    {counted !== null && (
                        <p className="text-sm text-slate-600">
                            {t('caisseSales.estimatedDifference')}:{' '}
                            <strong>
                                {money((counted - Math.round(Number(session.expected_balance) * 100)) / 100, locale)}
                            </strong>
                        </p>
                    )}
                    {confirming && (
                        <Notice>
                            {t('caisseSales.closeSessionConfirm', { sessionId: session.id, amount: money((counted ?? 0) / 100, locale) })}
                        </Notice>
                    )}
                    {error && <Notice error>{error}</Notice>}
                    <div className="flex flex-wrap gap-2">
                        <button
                            disabled={saving || counted === null}
                            className={`${buttonClass} !border-rose-200 !text-rose-700`}
                        >
                            {saving ? t('caisseSales.closing') : confirming ? t('caisseSales.confirmClose') : t('caisseSales.reviewClosing')}
                        </button>
                        {confirming && (
                            <button type="button" className={buttonClass} onClick={() => setConfirming(false)}>
                                {t('common.cancel')}
                            </button>
                        )}
                    </div>
                </fieldset>
            </form>
        </details>
    );
}
