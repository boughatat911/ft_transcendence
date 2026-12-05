"use client";

import { useEffect, useState } from "react";
import type { Expense } from "@/types/expense";
import type { FinancialSummary } from "@/types/accounting";
import { fetchAllExpenses, fetchFinancialSummary } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getMonthLabel, getPeriodOptions } from "@/lib/generalAccounting";
import { buildCostLines } from "@/lib/costAccounting";
import FinancialView from "@/components/accounting/financial/FinancialView";

export default function FinancialLoader() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const allExpenses = await fetchAllExpenses();
        const financialSummary = await fetchFinancialSummary();
        setExpenses(allExpenses);
        setSummary(financialSummary);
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
  const costLines = buildCostLines(expenses, today);

  const monthlyCashOut = summary.monthlyCashOut.map((row) => ({ ...row, label: getMonthLabel(row.month) }));

  const dates = [...payments.map((payment) => payment.date), ...costLines.map((line) => line.date)];
  const periodOptions = getPeriodOptions(dates);

  return (
    <FinancialView
      debts={summary.debts}
      supplierDebts={summary.supplierDebts}
      payments={payments}
      monthlyCashOut={monthlyCashOut}
      costLines={costLines}
      periodOptions={periodOptions}
      defaultPeriod={getDefaultPeriod(periodOptions, today)}
    />
  );
}
