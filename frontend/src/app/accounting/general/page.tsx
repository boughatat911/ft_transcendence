import type { Metadata } from "next";
import { generalSection } from "@/data/accountingSections";
import { getSavedExpenses } from "@/lib/api/server-expenses";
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

export default async function GeneralAccountingPage() {
  const expenses = await getSavedExpenses();
  const today = getToday();
  const entries = buildJournalEntries(expenses, today);
  const fixedAssets = buildFixedAssets(expenses, today);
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
