"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { Debt } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import StatCard from "@/components/accounting/StatCard";
import ReportPanel from "@/components/accounting/ReportPanel";
import DebtList from "@/components/accounting/financial/DebtList";

type FinancialOverviewTabProps = {
  overdueTotal: number;
  dueSoonTotal: number;
  moneyIn: number;
  paidOut: number;
  fixedCosts: number;
  upcomingDebts: Debt[];
};

export default function FinancialOverviewTab({
  overdueTotal,
  dueSoonTotal,
  moneyIn,
  paidOut,
  fixedCosts,
  upcomingDebts,
}: FinancialOverviewTabProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          title={t("acct.latePayments")}
          value={formatMoney(overdueTotal)}
          hint={t("acct.dueDatePassed")}
        />
        <StatCard
          title={t("acct.toPayNext30")}
          value={formatMoney(dueSoonTotal)}
          hint={t("acct.unpaidBillsComingDue")}
        />
        <StatCard
          title={t("acct.moneyInThisPeriod")}
          value={formatMoney(moneyIn)}
          hint={t("acct.moneyInHint")}
        />
        <StatCard
          title={t("acct.moneyOutThisPeriod")}
          value={formatMoney(paidOut)}
          hint={t("acct.moneyOutHint")}
        />
        <StatCard
          title={t("acct.fixedCostsThisPeriod")}
          value={formatMoney(fixedCosts)}
          hint={t("accounting.costsEvenWithoutSales")}
        />
      </div>

      <ReportPanel title={t("acct.nextPayments")} description={t("acct.nextPaymentsDesc")}>
        <DebtList debts={upcomingDebts} emptyText={t("acct.nothingToPay")} />
      </ReportPanel>
    </div>
  );
}
