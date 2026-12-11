'use client';

import type { ReactNode } from 'react';
import { useTranslation } from '@/i18n/TranslationContext';

export const panelClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6';
export const buttonClass =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-40';
export const primaryClass = `${buttonClass} !border-indigo-600 !bg-indigo-600 !text-white hover:!bg-indigo-700`;
export const inputClass =
    'mt-2 min-h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50';

export function money(amount: number | string, locale: string = 'en') {
    const localeMap: Record<string, string> = { en: 'en-US', fr: 'fr-FR', es: 'es-ES' };
    return `${Number(amount).toLocaleString(localeMap[locale] || locale || 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD`;
}

export function parseCents(value: string): number | null {
    if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
    const cents = Math.round(Number(value) * 100);
    return Number.isSafeInteger(cents) ? cents : null;
}

export function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) {
    return (
        <div
            role={error ? 'alert' : 'status'}
            className={`rounded-xl border p-4 text-sm ${
                error ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-indigo-100 bg-indigo-50 text-indigo-900'
            }`}
        >
            {children}
        </div>
    );
}

export function MoneyInput({
    id,
    label,
    value,
    onChange,
    required = false
}: {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    required?: boolean;
}) {
    const { t } = useTranslation();
    return (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
            {label}
            <input
                id={id}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                required={required}
                value={value}
                onChange={(event) => {
                    const next = event.target.value.replace(',', '.');
                    if (/^\d{0,8}(\.\d{0,2})?$/.test(next)) onChange(next);
                }}
                placeholder={t('caisseSales.placeholderAmount')}
                className={inputClass}
            />
        </label>
    );
}
