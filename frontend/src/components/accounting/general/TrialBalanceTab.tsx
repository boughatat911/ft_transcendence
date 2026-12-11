"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { LedgerAccount } from '@/types/accounting';
import { getTrialBalanceTotals } from '@/lib/generalAccounting';
import { formatNumber } from '@/lib/format';
import ReportPanel from '@/components/accounting/ReportPanel';

type TrialBalanceTabProps = {
    accounts: LedgerAccount[];
};

const headClass = 'px-4 py-2.5 text-left font-semibold text-slate-600';
const headRightClass = 'px-4 py-2.5 text-right font-semibold text-slate-600';
const cellClass = 'px-4 py-2 text-slate-700';
const cellRightClass = 'px-4 py-2 text-right tabular-nums text-slate-900';

export default function TrialBalanceTab({ accounts }: TrialBalanceTabProps) {
  const { t } = useTranslation();
    const totals = getTrialBalanceTotals(accounts);
    const isBalanced = totals.debit === totals.credit && totals.debitBalance === totals.creditBalance;

    return (
        <ReportPanel
            title={t("accounting.trialBalance")}
            description={t("acct.trialBalanceDesc")}
        >
            {accounts.length === 0 && <p className="p-5 text-[13px] text-slate-500">{t("acct.noEntriesPeriod")}</p>}
            {accounts.length > 0 && (
                <>
                    <div className="px-5 pt-4">
                        {isBalanced ? (
                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                ✓ Balanced total debit equals total credit
                            </span>
                        ) : (
                            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                                ⚠ Not balanced please check the entries
                            </span>
                        )}
                    </div>
                    <div className="overflow-x-auto pt-3">
                        <table className="w-full text-[13px]">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className={headClass}>Account</th>
                                    <th className={headRightClass}>{t("acct.totalDebit")}</th>
                                    <th className={headRightClass}>{t("acct.totalCredit")}</th>
                                    <th className={headRightClass}>{t("acct.debitBalance")}</th>
                                    <th className={headRightClass}>{t("acct.creditBalance")}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {accounts.map((account) => (
                                    <tr key={account.accountCode}>
                                        <td className={cellClass}>
                                            <span className="mr-2 font-mono text-xs text-slate-500">
                                                {account.accountCode}
                                            </span>
                                            {account.accountName}
                                        </td>
                                        <td className={cellRightClass}>{formatNumber(account.totalDebit)}</td>
                                        <td className={cellRightClass}>{formatNumber(account.totalCredit)}</td>
                                        <td className={cellRightClass}>
                                            {account.balance > 0 && formatNumber(account.balance)}
                                        </td>
                                        <td className={cellRightClass}>
                                            {account.balance < 0 && formatNumber(-account.balance)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="border-t-2 border-slate-300 bg-slate-50 font-semibold">
                                <tr>
                                    <td className={cellClass}>Total</td>
                                    <td className={cellRightClass}>{formatNumber(totals.debit)}</td>
                                    <td className={cellRightClass}>{formatNumber(totals.credit)}</td>
                                    <td className={cellRightClass}>{formatNumber(totals.debitBalance)}</td>
                                    <td className={cellRightClass}>{formatNumber(totals.creditBalance)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </>
            )}
        </ReportPanel>
    );
}
