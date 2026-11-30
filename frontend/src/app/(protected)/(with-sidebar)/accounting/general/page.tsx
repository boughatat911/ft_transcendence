import type { Metadata } from "next";
import { generalSection } from "@/data/accountingSections";
import { sampleExpenses } from "@/data/sampleExpenses";
import { getToday } from "@/lib/expenseHelpers";
import {
  buildFixedAssets,
  buildJournalEntries,
  getDefaultPeriod,
  getPeriodOptions,
} from "@/lib/generalAccounting";
import SectionPageHeader from "@/components/accounting/SectionPageHeader";
import GeneralAccountingView from "@/components/accounting/general/GeneralAccountingView";

export const metadata: Metadata = {
  title: "General accounting — SellerFlow",
  description: generalSection.description,
};

export const dynamic = "force-dynamic";

export default function GeneralAccountingPage() {
  const today = getToday();
  const entries = buildJournalEntries(sampleExpenses, today);
  const fixedAssets = buildFixedAssets(sampleExpenses, today);
  const periodOptions = getPeriodOptions(entries.map((entry) => entry.date));

  return (
    <>
      <SectionPageHeader section={generalSection} />
      <GeneralAccountingView
        entries={entries}
        fixedAssets={fixedAssets}
        periodOptions={periodOptions}
        defaultPeriod={getDefaultPeriod(periodOptions, today)}
        currentYear={today.slice(0, 4)}
      />
    </>
  );
}
