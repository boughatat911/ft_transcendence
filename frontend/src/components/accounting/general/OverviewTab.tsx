"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { LedgerAccount } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import StatCard from "@/components/accounting/StatCard";
import ChargesBreakdown from "@/components/accounting/general/ChargesBreakdown";

type OverviewTabProps = {
  chargesTotal: number;
  recoverableVat: number;
  amountOwed: number;
  equipmentValue: number;
  chargeAccounts: LedgerAccount[];
};

export default function OverviewTab({
  chargesTotal,
  recoverableVat,
  amountOwed,
  equipmentValue,
  chargeAccounts,
}: OverviewTabProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title={t("acct.spentThisPeriod")}
          value={formatMoney(chargesTotal)}
          hint={t("acct.allExpensesClass6")}
        />
        <StatCard
          title={t("acct.vatYouCanRecover")}
          value={formatMoney(recoverableVat)}
          hint={t("acct.vatDeductHint")}
        />
        <StatCard
          title={t("acct.youStillOwe")}
          value={formatMoney(amountOwed)}
          hint={t("acct.suppliersStaffHint")}
        />
        <StatCard
          title={t("acct.equipmentValue")}
          value={formatMoney(equipmentValue)}
          hint={t("acct.purchaseMinusDepreciation")}
        />
      </div>
      <ChargesBreakdown accounts={chargeAccounts} />
    </div>
  );
}
