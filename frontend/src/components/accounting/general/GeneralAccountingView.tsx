"use client";

import { useState } from "react";
import { useTranslation } from "@/i18n/TranslationContext";
import type { FixedAsset, JournalEntry, SelectOption, VatMonth } from "@/types/accounting";
import {
  buildLedger,
  getAmountOwed,
  getChargeAccounts,
  isInPeriod,
  isUpToPeriodEnd,
  sumAccounts,
  withoutVatSettlements,
} from "@/lib/generalAccounting";
import TabBar from "@/components/accounting/TabBar";
import PeriodSelect from "@/components/accounting/PeriodSelect";
import OverviewTab from "@/components/accounting/general/OverviewTab";
import JournalTab from "@/components/accounting/general/JournalTab";
import LedgerTab from "@/components/accounting/general/LedgerTab";
import TrialBalanceTab from "@/components/accounting/general/TrialBalanceTab";
import FixedAssetsTab from "@/components/accounting/general/FixedAssetsTab";
import VatTab from "@/components/accounting/general/VatTab";

type GeneralAccountingViewProps = {
  entries: JournalEntry[];
  fixedAssets: FixedAsset[];
  vatMonths: VatMonth[];
  periodOptions: SelectOption[];
  defaultPeriod: string;
  currentYear: string;
};

export default function GeneralAccountingView({
  entries,
  fixedAssets,
  vatMonths,
  periodOptions,
  defaultPeriod,
  currentYear,
}: GeneralAccountingViewProps) {
  const { t } = useTranslation();
  const tabs: SelectOption[] = [
    { value: "overview", label: t("acct.overview") },
    { value: "journal", label: t("acct.journal") },
    { value: "ledger", label: t("acct.ledger") },
    { value: "trial-balance", label: t("acct.trialBalance") },
    { value: "fixed-assets", label: t("acct.fixedAssets") },
    { value: "vat", label: t("acct.vat") },
  ];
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
        {activeTab !== "fixed-assets" && activeTab !== "vat" && (
          <PeriodSelect options={periodOptions} value={period} onChange={handlePeriodChange} />
        )}
      </div>

      {activeTab === "overview" && (
        <OverviewTab
          chargesTotal={sumAccounts(periodEntries, "6")}
          recoverableVat={sumAccounts(withoutVatSettlements(periodEntries), "3455")}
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
      {activeTab === "vat" && <VatTab months={vatMonths} />}
    </div>
  );
}
