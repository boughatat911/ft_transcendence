"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { LedgerAccount } from '@/types/accounting';
import { formatBalance, formatNumber } from '@/lib/format';
import ReportPanel from '@/components/accounting/ReportPanel';

type LedgerTabProps = {
    accounts: LedgerAccount[];
};

const headClass = 'px-4 py-2 text-left font-semibold text-slate-600';
const headRightClass = 'px-4 py-2 text-right font-semibold text-slate-600';
const cellClass = 'px-4 py-2 text-slate-700';
const cellRightClass = 'px-4 py-2 text-right tabular-nums text-slate-900';

export default function LedgerTab({ accounts }: LedgerTabProps) {
  const { t } = useTranslation();
    return (
        <ReportPanel
            title={t("acct.generalLedger")}
            description={t("acct.ledgerDesc")}
        >
            {accounts.length === 0 && <p className="p-5 text-[13px] text-slate-500">{t("acct.noEntriesPeriod")}</p>}
            <div className="divide-y divide-slate-200">
                {accounts.map((account) => (
                    <div key={account.accountCode}>
                        <div className="flex items-center justify-between gap-3 bg-slate-50 px-4 py-2.5">
                            <p className="text-[13.5px] font-semibold text-slate-900">
                                <span className="mr-2 font-mono text-xs text-slate-500">{account.accountCode}</span>
                                {account.accountName}
                            </p>
                            <p className="text-[13px] font-semibold tabular-nums text-slate-900">
                                {formatBalance(account.balance)}
                            </p>
                        </div>
                        <div className="overflow-x-auto">
                            {/* NEW CONCEPT: table-fixed + <colgroup>   every account table uses the same column widths, so the columns line up. */}
                            <table className="w-full min-w-[720px] table-fixed text-[13px]">
                                <colgroup>
                                    <col className="w-28" />
                                    <col className="w-40" />
                                    <col />
                                    <col className="w-32" />
                                    <col className="w-32" />
                                    <col className="w-36" />
                                </colgroup>
                                <thead>
                                    <tr>
                                        <th className={headClass}>Date</th>
                                        <th className={headClass}>Ref.</th>
                                        <th className={headClass}>Label</th>
                                        <th className={headRightClass}>Debit</th>
                                        <th className={headRightClass}>Credit</th>
                                        <th className={headRightClass}>Balance</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {account.lines.map((line) => (
                                        <tr key={line.id}>
                                            <td className={`${cellClass} whitespace-nowrap`}>{line.date}</td>
                                            <td
                                                className={`${cellClass} truncate text-slate-500`}
                                                title={line.reference}
                                            >
                                                {line.reference}
                                            </td>
                                            <td className={`${cellClass} truncate`} title={line.label}>
                                                {line.label}
                                            </td>
                                            <td className={cellRightClass}>
                                                {line.debit > 0 && formatNumber(line.debit)}
                                            </td>
                                            <td className={cellRightClass}>
                                                {line.credit > 0 && formatNumber(line.credit)}
                                            </td>
                                            <td className={cellRightClass}>{formatBalance(line.balance)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
            </div>
        </ReportPanel>
    );
}
