"use client";

import { useEffect, useState } from "react";
import type { ApiExpense, Expense } from "@/types/expense";
import { getApiBase } from "@/utils/api";
import { toExpense } from "@/lib/expenseHelpers";
import ExpenseForm from "@/components/expenses/ExpenseForm";
import ExpenseList from "@/components/expenses/ExpenseList";

export default function ExpenseManager() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const response = await fetch(`${getApiBase()}/expenses`, {
          credentials: "include",
        });
        if (!response.ok) {
          setLoadError("Could not load your expenses.");
          return;
        }
        const data: ApiExpense[] = await response.json();
        setExpenses(data.map(toExpense));
      } catch {
        setLoadError("The server is not reachable.");
      } finally {
        setIsLoading(false);
      }
    }

    loadExpenses();
  }, []);

  function handleSave(newExpense: Expense) {
    setExpenses([newExpense, ...expenses]);
  }

  function handlePaid(updated: Expense) {
    setExpenses(expenses.map((expense) => (expense.id === updated.id ? updated : expense)));
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
      <ExpenseForm onSave={handleSave} />
      <ExpenseList expenses={expenses} isLoading={isLoading} loadError={loadError} onPaid={handlePaid} />
    </div>
  );
}
