'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Wallet } from 'lucide-react';
import { getActiveSession, openSession } from '@/lib/api/caisse';
import type { CaisseSession } from './types';
import { MoneyInput, Notice, panelClass, parseCents, primaryClass } from './ui';

export default function OpenSessionForm({ onOpened }: { onOpened: (session: CaisseSession) => void }) {
    const [amount, setAmount] = useState('');
    const [saving, setSaving] = useState(false);
    const submitting = useRef(false);
    const [error, setError] = useState('');
    async function submit(event: FormEvent) {
        event.preventDefault();
        const cents = parseCents(amount);
        if (submitting.current || cents === null) return;
        submitting.current = true;
        setSaving(true);
        setError('');
        try {
            onOpened(await openSession(cents / 100));
        } catch (error) {
            // Recover if the server opened the session but its response was lost.
            const active = await getActiveSession().catch(() => null);
            if (active) onOpened(active);
            else setError(error instanceof Error ? error.message : 'Unable to open the session.');
        } finally {
            submitting.current = false;
            setSaving(false);
        }
    }
    return (
        <section className={`${panelClass} mx-auto max-w-xl`}>
            <div className="mb-5 inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Wallet aria-hidden="true" size={28} />
            </div>
            <h2 className="text-xl font-semibold">Open caisse session</h2>
            <p className="mb-6 mt-2 text-sm leading-relaxed text-slate-500">
                Count the cash in your drawer before your first sale. This becomes the opening balance for this session.
            </p>
            <form onSubmit={submit}>
                <fieldset disabled={saving} className="space-y-4">
                    <MoneyInput
                        id="opening-balance"
                        label="Opening balance (MAD)"
                        required
                        value={amount}
                        onChange={(value) => {
                            setAmount(value);
                            setError('');
                        }}
                    />
                    <p className="text-xs text-slate-500">Enter 0 if the drawer is empty.</p>
                    {error && <Notice error>{error}</Notice>}
                    <button className={`${primaryClass} w-full`} disabled={saving || parseCents(amount) === null}>
                        {saving ? 'Opening…' : 'Open session'}
                    </button>
                </fieldset>
            </form>
        </section>
    );
}
