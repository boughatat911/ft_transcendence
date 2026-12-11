"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import { useState } from "react";
import type { CostLine, ExcludedCharge, JournalEntry, SelectOption } from "@/types/accounting";
import { isInPeriod } from "@/lib/generalAccounting";
import {
  buildDistributionTable,
  getActivities,
  getActivityTotals,
  getReconciliation,
  sumCostLines,
  sumExcluded,
} from "@/lib/costAccounting";
import TabBar from "@/components/accounting/TabBar";
import PeriodSelect from "@/components/accounting/PeriodSelect";
import CostOverviewTab from "@/components/accounting/cost/CostOverviewTab";
import DistributionTableTab from "@/components/accounting/cost/DistributionTableTab";
import ActivitiesTab from "@/components/accounting/cost/ActivitiesTab";
import ReconciliationTab from "@/components/accounting/cost/ReconciliationTab";

type CostAccountingViewProps = {
  costLines: CostLine[];
  excludedCharges: ExcludedCharge[];
  entries: JournalEntry[];
  periodOptions: SelectOption[];
  defaultPeriod: string;
};

export default function CostAccountingView({
  costLines,
  excludedCharges,
  entries,
  periodOptions,
  defaultPeriod,
}: CostAccountingViewProps) {
  const { t } = useTranslation();
  const tabs: SelectOption[] = [
    { value: 'overview', label: t('accounting.overview') },
    { value: 'distribution', label: t('accounting.distributionTable') },
    { value: 'activities', label: t('acct.byActivity') },
    { value: 'reconciliation', label: t('accounting.reconciliation') },
  ];
  const [activeTab, setActiveTab] = useState("overview");
  const [period, setPeriod] = useState(defaultPeriod);

  function handleTabSelect(value: string) {
    setActiveTab(value);
  }

  function handlePeriodChange(value: string) {
    setPeriod(value);
  }

  const periodLines = costLines.filter((line) => isInPeriod(line.date, period));
  const periodExcluded = excludedCharges.filter((charge) => isInPeriod(charge.date, period));
  const periodEntries = entries.filter((entry) => isInPeriod(entry.date, period));

  const activities = getActivities(periodLines);
  const activityTotals = getActivityTotals(periodLines, activities);
  const totalCost = sumCostLines(periodLines);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabBar tabs={tabs} activeTab={activeTab} onSelect={handleTabSelect} />
        <PeriodSelect options={periodOptions} value={period} onChange={handlePeriodChange} />
      </div>

      {activeTab === "overview" && (
        <CostOverviewTab
          totalCost={totalCost}
          directCost={sumCostLines(periodLines.filter((line) => line.kind === "direct"))}
          indirectCost={sumCostLines(periodLines.filter((line) => line.kind === "indirect"))}
          excludedTotal={sumExcluded(periodExcluded)}
          activities={activityTotals}
        />
      )}
      {activeTab === "distribution" && (
        <DistributionTableTab
          rows={buildDistributionTable(periodLines)}
          activities={activities}
          activityTotals={activityTotals}
          totalCost={totalCost}
        />
      )}
      {activeTab === "activities" && <ActivitiesTab activities={activityTotals} />}
      {activeTab === "reconciliation" && (
        <ReconciliationTab
          reconciliation={getReconciliation(periodEntries, periodLines, periodExcluded)}
          excludedCharges={periodExcluded}
        />
      )}
    </div>
  );
}
