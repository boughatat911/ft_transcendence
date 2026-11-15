"use client";

import { useState } from "react";
import type { FixedAsset, JournalEntry, SelectOption } from "@/types/accounting";
import {
  buildLedger,
  getAmountOwed,
  getChargeAccounts,
  isInPeriod,
  isUpToPeriodEnd,
  sumAccounts,
} from "@/lib/generalAccounting";
import TabBar from "@/components/accounting/TabBar";
import PeriodSelect from "@/components/accounting/PeriodSelect";
import OverviewTab from "@/components/accounting/general/OverviewTab";
import JournalTab from "@/components/accounting/general/JournalTab";
import LedgerTab from "@/components/accounting/general/LedgerTab";
import TrialBalanceTab from "@/components/accounting/general/TrialBalanceTab";
import FixedAssetsTab from "@/components/accounting/general/FixedAssetsTab";

type GeneralAccountingViewProps = {
  entries: JournalEntry[];
  fixedAssets: FixedAsset[];
  periodOptions: SelectOption[];
  defaultPeriod: string;
  currentYear: string;
};

const tabs: SelectOption[] = [
  { value: "overview", label: "Overview" },
  { value: "journal", label: "Journal" },
  { value: "ledger", label: "Ledger" },
  { value: "trial-balance", label: "Trial balance" },
  { value: "fixed-assets", label: "Fixed assets" },
];

export default function GeneralAccountingView({
  entries,
  fixedAssets,
  periodOptions,
  defaultPeriod,
  currentYear,
}: GeneralAccountingViewProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [period, setPeriod] = useState(defaultPeriod);

  function handleTabSelect(value: string) {
    setActiveTab(value);
  }

  function handlePeriodChange(value: string) {
    setPeriod(value);
  }

  const periodEntries = entries.filter((entry) => isInPeriod(entry.date, period));
  const entriesToPeriodEnd = entries.filter((entry) => isUpToPeriodEnd(entry.date, period));
  const periodLedger = buildLedger(periodEntries);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabBar tabs={tabs} activeTab={activeTab} onSelect={handleTabSelect} />
        {activeTab !== "fixed-assets" && (
          <PeriodSelect options={periodOptions} value={period} onChange={handlePeriodChange} />
        )}
      </div>

      {activeTab === "overview" && (
        <OverviewTab
          chargesTotal={sumAccounts(periodEntries, "6")}
          recoverableVat={sumAccounts(periodEntries, "3455")}
          amountOwed={getAmountOwed(entriesToPeriodEnd)}
          equipmentValue={sumAccounts(entriesToPeriodEnd, "2")}
          chargeAccounts={getChargeAccounts(periodLedger)}
        />
      )}
      {activeTab === "journal" && <JournalTab entries={periodEntries} />}
      {activeTab === "ledger" && <LedgerTab accounts={periodLedger} />}
      {activeTab === "trial-balance" && <TrialBalanceTab accounts={periodLedger} />}
      {activeTab === "fixed-assets" && (
        <FixedAssetsTab assets={fixedAssets} currentYear={currentYear} />
      )}
    </div>
  );
}
