"use client";

import { useEffect, useState } from "react"; // package
import type { InventoryValue, StockCount } from "@/types/accounting"; // local file
import { fetchInventoryValue, fetchStockCounts } from "@/lib/expenseApi"; // local file
import StockCountForm from "@/components/accounting/statements/StockCountForm"; // local file
import StockCountList from "@/components/accounting/statements/StockCountList"; // local file

export default function StatementsLoader() {
  const [stockCounts, setStockCounts] = useState<StockCount[]>([]);
  const [inventoryValue, setInventoryValue] = useState<InventoryValue | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadStockCounts() {
      try {
        const allCounts = await fetchStockCounts();
        const todayValue = await fetchInventoryValue();
        setStockCounts(allCounts);
        setInventoryValue(todayValue);
      } catch {
        setLoadError("Could not load your stock counts.");
      } finally {
        setIsLoading(false);
      }
    }
    loadStockCounts();
  }, []);

  function handleSaved(saved: StockCount) {
    // NEW CONCEPT: spread + sort — a new array with the saved count added, kept in date order.
    const updated = [...stockCounts, saved];
    updated.sort((a, b) => a.countDate.localeCompare(b.countDate));
    setStockCounts(updated);
  }

  if (isLoading) {
    return <p className="text-[13px] text-slate-500">Loading your stock counts...</p>;
  }

  if (loadError !== "" || inventoryValue === null) {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <StockCountForm inventoryValue={inventoryValue} onSaved={handleSaved} />
      <StockCountList stockCounts={stockCounts} />
    </div>
  );
}
