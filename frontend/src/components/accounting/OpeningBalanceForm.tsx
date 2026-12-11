'use client';

import { useState } from 'react'; // package
import type { ChangeEvent, FormEvent } from 'react'; // package
import type { OpeningBalance } from '@/types/accounting'; // local file
import { getApiBase } from '@/utils/api'; // local file
import { getToday } from '@/lib/expenseHelpers'; // local file
import { useTranslation } from '@/i18n/TranslationContext'; // local file

type OpeningBalanceFormProps = {
    onSaved: (saved: OpeningBalance) => void;
};

const inputClass =
    'h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] ' +
    'focus:border-indigo-400 focus:outline-none';

export default function OpeningBalanceForm({ onSaved }: OpeningBalanceFormProps) {
    const { t } = useTranslation();
    const [legalForm, setLegalForm] = useState('sole_owner');
    const [startDate, setStartDate] = useState(getToday());
    const [cashAmount, setCashAmount] = useState('');
    const [bankAmount, setBankAmount] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    function handleLegalFormChange(e: ChangeEvent<HTMLInputElement>) {
        setLegalForm(e.target.value);
    }

    function handleStartDateChange(e: ChangeEvent<HTMLInputElement>) {
        setStartDate(e.target.value);
    }

    function handleCashChange(e: ChangeEvent<HTMLInputElement>) {
        setCashAmount(e.target.value);
    }

    function handleBankChange(e: ChangeEvent<HTMLInputElement>) {
        setBankAmount(e.target.value);
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        // NEW CONCEPT: e.preventDefault()   stops the browser from reloading the page when the form is sent.
        e.preventDefault();

        if (cashAmount === '' || bankAmount === '') {
            setErrorMessage(t('acct.enterBothAmounts'));
            return;
        }

        setIsSaving(true);
        setErrorMessage('');
        try {
            const response = await fetch(`${getApiBase()}/expenses/accounting/opening-balance`, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    legalForm: legalForm,
                    startDate: startDate,
                    cashAmount: Number(cashAmount),
                    bankAmount: Number(bankAmount)
                })
            });
            if (response.status === 409) {
                setErrorMessage(t('acct.startingBalancesAlreadySet'));
                return;
            }
            if (!response.ok) {
                setErrorMessage(t('acct.checkAmountsDate'));
                return;
            }
            const saved: OpeningBalance = await response.json();
            onSaved(saved);
        } catch {
            setErrorMessage(t('acct.couldNotSaveStartingBalances'));
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex max-w-xl flex-col gap-4 rounded-[14px] border border-indigo-200
        bg-white p-5 shadow-card"
        >
            <div>
                <h2 className="text-[15px] font-semibold text-slate-900">{t('acct.setStartingBalances')}</h2>
                <p className="text-[13px] text-slate-600">
                    {t('acct.startingBalancesIntro')}
                </p>
            </div>

            <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-xs text-slate-500">{t("acct.yourShopIs")}</legend>
                <label className="flex items-center gap-2 text-[13.5px]">
                    <input
                        type="radio"
                        name="legalForm"
                        value="sole_owner"
                        checked={legalForm === 'sole_owner'}
                        onChange={handleLegalFormChange}
                    />
                    {t('acct.soleOwnerOnePerson')}
                </label>
                <label className="flex items-center gap-2 text-[13.5px]">
                    <input
                        type="radio"
                        name="legalForm"
                        value="company"
                        checked={legalForm === 'company'}
                        onChange={handleLegalFormChange}
                    />
                    {t('acct.companySarlSa')}
                </label>
            </fieldset>

            <label className="flex flex-col gap-1">
                <span className="text-xs text-slate-500">{t("acct.startDate")}</span>
                <input type="date" value={startDate} onChange={handleStartDateChange} className={inputClass} />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-xs text-slate-500">{t("acct.cashInRegister")}</span>
                <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={cashAmount}
                    onChange={handleCashChange}
                    className={inputClass}
                />
            </label>

            <label className="flex flex-col gap-1">
                <span className="text-xs text-slate-500">{t("acct.moneyInBank")}</span>
                <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={bankAmount}
                    onChange={handleBankChange}
                    className={inputClass}
                />
            </label>

            {errorMessage && <p className="text-[13px] font-medium text-red-600">{errorMessage}</p>}

            <button
                type="submit"
                disabled={isSaving}
                className="h-10 w-full rounded-lg bg-indigo-600 text-[13.5px] font-semibold text-white
          hover:bg-indigo-700 disabled:opacity-60"
            >
                {t('acct.saveStartingBalances')}
            </button>
        </form>
    );
}
