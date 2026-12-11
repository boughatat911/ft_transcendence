"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { ExcludedCharge, Reconciliation } from '@/types/accounting';
import { formatNumber } from '@/lib/format';
import ReportPanel from '@/components/accounting/ReportPanel';

type ReconciliationTabProps = {
    reconciliation: Reconciliation;
    excludedCharges: ExcludedCharge[];
};

const rowClass = 'flex items-center justify-between gap-4 px-5 py-2.5 text-[13px]';

export default function ReconciliationTab({ reconciliation, excludedCharges }: ReconciliationTabProps) {
  const { t } = useTranslation();
    return (
        <div className="space-y-5">
            <ReportPanel
                title={t("acct.reconciliationWithGeneral")}
                description={t("acct.reconciliationDesc")}
            >
                <div className="px-5 pt-4">
                    {reconciliation.isMatching ? (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            ✓ Matches general accounting
                        </span>
                    ) : (
                        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                            ⚠ Difference found please check the allocations
                        </span>
                    )}
                </div>
                <div className="divide-y divide-slate-100 pt-3">
                    <div className={rowClass}>
                        <span className="text-slate-700">{t("acct.expensesClass6")}</span>
                        <span className="tabular-nums">{formatNumber(reconciliation.generalCharges)}</span>
                    </div>
                    <div className={rowClass}>
                        <span className="text-slate-700">− {t("acct.notCountedFines")}</span>
                        <span className="tabular-nums">−{formatNumber(reconciliation.excluded)}</span>
                    </div>
                    <div className={rowClass}>
                        <span className="text-slate-700">− {t("acct.depreciationDec31")}</span>
                        <span className="tabular-nums">−{formatNumber(reconciliation.generalDepreciation)}</span>
                    </div>
                    <div className={rowClass}>
                        <span className="text-slate-700">+ {t("acct.depreciationSpread")}</span>
                        <span className="tabular-nums">+{formatNumber(reconciliation.spreadDepreciation)}</span>
                    </div>
                    <div className={`${rowClass} bg-slate-50 font-semibold`}>
                        <span className="text-slate-900">= {t("acct.expectedCost")}</span>
                        <span className="tabular-nums">{formatNumber(reconciliation.expectedCost)}</span>
                    </div>
                    <div className={`${rowClass} font-semibold`}>
                        <span className="text-slate-900">{t("acct.totalCostTable")}</span>
                        <span className="tabular-nums">{formatNumber(reconciliation.costTotal)}</span>
                    </div>
                </div>
            </ReportPanel>

            <ReportPanel
                title={t("acct.notCountedInCosts")}
                description={t("acct.expensesKeptGeneral")}
            >
                {excludedCharges.length === 0 && (
                    <p className="p-5 text-[13px] text-slate-500">{t("acct.nothingLeftOut")}</p>
                )}
                <ul className="divide-y divide-slate-100">
                    {excludedCharges.map((charge) => (
                        <li key={charge.id} className={rowClass}>
                            <span className="text-slate-700">
                                <span className="mr-2 text-slate-400">{charge.date}</span>
                                <span className="mr-2 font-mono text-xs text-slate-500">{charge.accountCode}</span>
                                {charge.label}
                            </span>
                            <span className="tabular-nums">{formatNumber(charge.amount)}</span>
                        </li>
                    ))}
                </ul>
            </ReportPanel>
        </div>
    );
}
