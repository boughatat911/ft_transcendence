"use client";

import { useState } from "react"; // package
import { useTranslation } from "@/i18n/TranslationContext"; // local file
import type { InventoryValue, SelectOption, StockCount } from "@/types/accounting"; // local file
import TabBar from "@/components/accounting/TabBar"; // local file
import PeriodSelect from "@/components/accounting/PeriodSelect"; // local file
import StockCountForm from "@/components/accounting/statements/StockCountForm"; // local file
import StockCountList from "@/components/accounting/statements/StockCountList"; // local file
import CpcTab from "@/components/accounting/statements/CpcTab"; // local file
import BilanTab from "@/components/accounting/statements/BilanTab"; // local file

type StatementsViewProps = {
  stockCounts: StockCount[];
  inventoryValue: InventoryValue;
  years: number[];
  onStockCountSaved: (saved: StockCount) => void;
};

export default function StatementsView({
  stockCounts,
  inventoryValue,
  years,
  onStockCountSaved,
}: StatementsViewProps) {
  const tabs = [
    { value: 'stock', label: 'Stock counts' },
    { value: 'cpc', label: 'CPC' },
    { value: 'bilan', label: 'Bilan' },
  ];
  const [activeTab, setActiveTab] = useState("stock");
  // years come newest first, so the first one is this year
  const [year, setYear] = useState(String(years[0]));

  const yearOptions = years.map((item) => ({ value: String(item), label: String(item) }));

  function handleTabSelect(value: string) {
    setActiveTab(value);
  }

  function handleYearChange(value: string) {
    setYear(value);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabBar tabs={tabs} activeTab={activeTab} onSelect={handleTabSelect} />
        {activeTab !== "stock" && (
          <PeriodSelect options={yearOptions} value={year} onChange={handleYearChange} />
        )}
      </div>

      {activeTab === "stock" && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <StockCountForm inventoryValue={inventoryValue} onSaved={onStockCountSaved} />
          <StockCountList stockCounts={stockCounts} />
        </div>
      )}
      {/* key={year}: a new year starts a fresh tab, so the old year is never shown while loading. */}
      {activeTab === "cpc" && <CpcTab key={year} year={Number(year)} />}
      {activeTab === "bilan" && <BilanTab key={year} year={Number(year)} />}
    </div>
  );
}
