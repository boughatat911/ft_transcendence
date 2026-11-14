import type { Metadata } from "next";
import { costSection } from "@/data/accountingSections";
import { sampleExpenses } from "@/data/sampleExpenses";
import { getToday } from "@/lib/expenseHelpers";
import { buildJournalEntries, getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import { buildCostLines, buildExcludedCharges } from "@/lib/costAccounting";
import SectionPageHeader from "@/components/accounting/SectionPageHeader";
import CostAccountingView from "@/components/accounting/cost/CostAccountingView";

export const metadata: Metadata = {
  title: "Cost accounting — SellerFlow",
  description: costSection.description,
};

export const dynamic = "force-dynamic";

export default function CostAccountingPage() {
  const today = getToday();
  const entries = buildJournalEntries(sampleExpenses, today);
  const costLines = buildCostLines(sampleExpenses, today);
  const excludedCharges = buildExcludedCharges(sampleExpenses);

  const dates = [...entries.map((entry) => entry.date), ...costLines.map((line) => line.date)];
  const periodOptions = getPeriodOptions(dates);

  return (
    <>
      <SectionPageHeader section={costSection} />
      <CostAccountingView
        costLines={costLines}
        excludedCharges={excludedCharges}
        entries={entries}
        periodOptions={periodOptions}
        defaultPeriod={getDefaultPeriod(periodOptions, today)}
      />
    </>
  );
}
