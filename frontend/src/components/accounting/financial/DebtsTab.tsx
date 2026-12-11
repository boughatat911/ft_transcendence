"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { Debt, SupplierDebt } from "@/types/accounting";
import { sumDebts } from "@/lib/financialManagement";
import { formatMoney, formatNumber } from "@/lib/format";
import StatCard from "@/components/accounting/StatCard";
import ReportPanel from "@/components/accounting/ReportPanel";
import DebtList from "@/components/accounting/financial/DebtList";

type DebtsTabProps = {
  debts: Debt[];
  supplierDebts: SupplierDebt[];
};

export default function DebtsTab({ debts, supplierDebts }: DebtsTabProps) {
  const { t } = useTranslation();
  const overdue = debts.filter((debt) => debt.status === "overdue");
  const week = debts.filter((debt) => debt.status === "week");
  const month = debts.filter((debt) => debt.status === "month");
  const later = debts.filter((debt) => debt.status === "later");

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title={t("acct.late")} value={formatMoney(sumDebts(overdue))} hint={t("acct.billsCount", { count: overdue.length })} />
        <StatCard title={t("acct.within7Days")} value={formatMoney(sumDebts(week))} hint={t("acct.billsCount", { count: week.length })} />
        <StatCard title={t("acct.within30Days")} value={formatMoney(sumDebts(month))} hint={t("acct.billsCount", { count: month.length })} />
        <StatCard title={t("acct.later")} value={formatMoney(sumDebts(later))} hint={t("acct.billsCount", { count: later.length })} />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        <ReportPanel
          title={t("acct.unpaidBills")}
          description={`Total owed today: ${formatMoney(sumDebts(debts))}. The most urgent first.`}
        >
          <DebtList debts={debts} emptyText={t("acct.nothingToPay")} />
        </ReportPanel>

        <ReportPanel title={t("acct.bySupplier")} description={t("acct.whoYouOweMost")}>
          {supplierDebts.length === 0 && (
            <p className="p-5 text-[13px] text-slate-500">{t("acct.youOweNothing")}</p>
          )}
          <ul className="divide-y divide-slate-100">
            {supplierDebts.map((item) => (
              <li key={item.supplier} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[13px]">
                <span className="text-slate-700">
                  {item.supplier}
                  <span className="ml-2 text-xs text-slate-400">{item.count} bill(s)</span>
                </span>
                <span className="font-semibold tabular-nums text-slate-900">{formatNumber(item.total)}</span>
              </li>
            ))}
          </ul>
        </ReportPanel>
      </div>
    </div>
  );
}
