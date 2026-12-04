"use client";

import { useEffect, useState } from "react";
import type { Expense } from "@/types/expense";
import { fetchAllExpenses } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import { buildCostLines } from "@/lib/costAccounting";
import {
  buildDebts,
  buildMonthlyCashOut,
  buildPayments,
  getSupplierDebts,
} from "@/lib/financialManagement";
import FinancialView from "@/components/accounting/financial/FinancialView";

export default function FinancialLoader() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const allExpenses = await fetchAllExpenses();
        setExpenses(allExpenses);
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

  if (loadError !== "") {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  const today = getToday();
  const debts = buildDebts(expenses, today);
  const payments = buildPayments(expenses);
  const costLines = buildCostLines(expenses, today);

  const dates = [...payments.map((payment) => payment.date), ...costLines.map((line) => line.date)];
  const periodOptions = getPeriodOptions(dates);

  return (
    <FinancialView
      debts={debts}
      supplierDebts={getSupplierDebts(debts)}
      payments={payments}
      monthlyCashOut={buildMonthlyCashOut(expenses)}
      costLines={costLines}
      periodOptions={periodOptions}
      defaultPeriod={getDefaultPeriod(periodOptions, today)}
    />
  );
}
