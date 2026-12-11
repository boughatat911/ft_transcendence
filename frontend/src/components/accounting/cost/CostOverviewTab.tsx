"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { ActivityTotal } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import StatCard from "@/components/accounting/StatCard";
import ActivityBars from "@/components/accounting/cost/ActivityBars";

type CostOverviewTabProps = {
  totalCost: number;
  directCost: number;
  indirectCost: number;
  excludedTotal: number;
  activities: ActivityTotal[];
};

export default function CostOverviewTab({
  totalCost,
  directCost,
  indirectCost,
  excludedTotal,
  activities,
}: CostOverviewTabProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title={t("acct.totalCost")}
          value={formatMoney(totalCost)}
          hint={t("acct.everythingActivitiesCost")}
        />
        <StatCard
          title={t("accounting.directCosts")}
          value={formatMoney(directCost)}
          hint={t("acct.usedByOneActivity")}
        />
        <StatCard
          title={t("acct.sharedCosts")}
          value={formatMoney(indirectCost)}
          hint={t("acct.splitBetweenActivities")}
        />
        <StatCard
          title={t("acct.notCounted")}
          value={formatMoney(excludedTotal)}
          hint={t("acct.notBusinessCost")}
        />
      </div>
      <ActivityBars activities={activities} />
    </div>
  );
}
