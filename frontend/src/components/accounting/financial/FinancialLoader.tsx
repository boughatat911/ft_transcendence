"use client";

import { useEffect, useState } from "react";
import type { CostLine, FinancialSummary } from "@/types/accounting";
import { fetchCostSummary, fetchFinancialSummary } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getMonthLabel, getPeriodOptions } from "@/lib/generalAccounting";
import FinancialView from "@/components/accounting/financial/FinancialView";

export default function FinancialLoader() {
  const [costLines, setCostLines] = useState<CostLine[]>([]);
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const financialSummary = await fetchFinancialSummary();
        const costSummary = await fetchCostSummary();
        setSummary(financialSummary);
        setCostLines(costSummary.costLines);
      } catch {
        setLoadError("Could not load your expenses.");
      } finally {
        setIsLoading(false);
      }
    }
    loadExpenses();
  }, []);

  if (isLoading) {
    return <p className="text-[13px] text-slate-500">Loading your expenses...</p>;
  }

  if (loadError !== "" || summary === null) {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  const today = getToday();
  const payments = summary.payments;

  const monthlyCashOut = summary.monthlyCashOut.map((row) => ({ ...row, label: getMonthLabel(row.month) }));

  const dates = [
    ...payments.map((payment) => payment.date),
    ...summary.receipts.map((receipt) => receipt.date),
    ...costLines.map((line) => line.date),
  ];
  const periodOptions = getPeriodOptions(dates);

  return (
    <FinancialView
      debts={summary.debts}
      supplierDebts={summary.supplierDebts}
      payments={payments}
      receipts={summary.receipts}
      customersOwe={summary.customersOwe}
      monthlyCashOut={monthlyCashOut}
      costLines={costLines}
      periodOptions={periodOptions}
      defaultPeriod={getDefaultPeriod(periodOptions, today)}
    />
  );
}
