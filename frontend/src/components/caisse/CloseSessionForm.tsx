'use client';

import { useRef, useState, type FormEvent } from 'react';
import { closeSession, getSession } from '@/lib/api/caisse';
import type { CaisseSession } from './types';
import { buttonClass, money, MoneyInput, Notice, parseCents } from './ui';

type Props = {
    session: CaisseSession;
    onClosed: (session: CaisseSession) => void;
    onBusyChange: (busy: boolean) => void;
    hasCart: boolean;
};
export default function CloseSessionForm({ session, onClosed, onBusyChange, hasCart }: Props) {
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
            else setError(error instanceof Error ? error.message : 'Unable to close the session.');
        } finally {
            submitting.current = false;
            setSaving(false);
            onBusyChange(false);
        }
    }
    return (
        <details className="mt-6 border-t border-slate-100 pt-5">
            <summary className="cursor-pointer py-2 text-sm font-medium text-slate-600">Close caisse session</summary>
            <p className="my-3 text-xs leading-relaxed text-slate-500">
                Count only cash in the drawer. Card terminal payments are not included in the expected cash balance.
            </p>
            {hasCart && (
                <p className="mb-3 text-sm text-amber-700">Complete or clear the current cart before closing.</p>
            )}
            <form onSubmit={submit}>
                <fieldset disabled={saving || hasCart} className="space-y-4">
                    <MoneyInput
                        id="closing-balance"
                        label="Counted cash (MAD)"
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
                            Estimated difference:{' '}
                            <strong>
                                {money((counted - Math.round(Number(session.expected_balance) * 100)) / 100)}
                            </strong>
                        </p>
                    )}
                    {confirming && (
                        <Notice>
                            Close session #{session.id} with {money((counted ?? 0) / 100)} counted cash? You will need
                            to open a new session for further sales.
                        </Notice>
                    )}
                    {error && <Notice error>{error}</Notice>}
                    <div className="flex flex-wrap gap-2">
                        <button
                            disabled={saving || counted === null}
                            className={`${buttonClass} !border-rose-200 !text-rose-700`}
                        >
                            {saving ? 'Closing…' : confirming ? 'Confirm close' : 'Review closing'}
                        </button>
                        {confirming && (
                            <button type="button" className={buttonClass} onClick={() => setConfirming(false)}>
                                Cancel
                            </button>
                        )}
                    </div>
                </fieldset>
            </form>
        </details>
    );
}
