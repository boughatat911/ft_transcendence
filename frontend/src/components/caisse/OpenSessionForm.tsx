'use client';

import { useState, type FormEvent } from 'react';
import { openSession } from '@/lib/api/caisse';
import type { CaisseSession } from './types';

type OpenSessionFormProps = {
    onOpened: (session: CaisseSession) => void;
};

export default function OpenSessionForm({ onOpened }: OpenSessionFormProps) {
    const [amount, setAmount] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) return;

        const openingBalance = Number(amount);

        if (amount.trim() === '' || !Number.isFinite(openingBalance) || openingBalance < 0) {
            setError('Enter a valid opening amount.');
            return;
        }

        setSaving(true);
        setError(null);

        try {
            const session = await openSession(openingBalance);
            onOpened(session);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Unable to open the session.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Open caisse session</h2>

            <label htmlFor="opening-balance">Opening balance (MAD)</label>

            <input
                id="opening-balance"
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
                {saving ? 'Opening...' : 'Open session'}
            </button>
        </form>
    );
}
