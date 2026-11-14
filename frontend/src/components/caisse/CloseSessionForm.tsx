'use client';

import { useState, type FormEvent } from 'react';
import { closeSession } from '@/lib/api/caisse';
import type { CaisseSession } from './types';

type CloseSessionFormProps = {
    sessionId: number;
    onClosed: (session: CaisseSession) => void;
};

export default function CloseSessionForm({ sessionId, onClosed }: CloseSessionFormProps) {
    const [amount, setAmount] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) return;

        const closingBalance = Number(amount);

        if (amount.trim() === '' || !Number.isFinite(closingBalance) || closingBalance < 0) {
            setError('Enter a valid counted cash amount.');
            return;
        }

        setSaving(true);
        setError(null);

        try {
            const closedSession = await closeSession(sessionId, closingBalance);

            onClosed(closedSession);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Unable to close the session.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Close caisse session</h2>

            <label htmlFor="closing-balance">Counted cash (MAD)</label>

            <input
                id="closing-balance"
                type="number"
                min="0"
                step="0.01"
                required
                value={amount}
                disabled={saving}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="100.00"
                className="block mt-2 mb-4 w-64 rounded-lg border border-gray-300 bg-white px-3 py-2"
            />

            {error && <p role="alert">{error}</p>}

            <button type="submit" disabled={saving || amount.trim() === ''}>
                {saving ? 'Closing...' : 'Close session'}
            </button>
        </form>
    );
}
