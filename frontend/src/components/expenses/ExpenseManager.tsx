"use client";

import { useState, useEffect } from "react";
import { getExpenses, saveExpense } from "@/lib/api/expenses";
import type { Expense } from "@/types/expense";
import ExpenseForm from "@/components/expenses/ExpenseForm";
import ExpenseList from "@/components/expenses/ExpenseList";

export default function ExpenseManager() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let cancelled = false;
    getExpenses()
      .then((rows) => {
        if (!cancelled) {
          setExpenses(rows);
          setError("");
        }
      })
      .catch((error) => {
        if (!cancelled) setError(error.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  async function handleSave(newExpense: Expense) {
    const saved = await saveExpense(newExpense);
    setExpenses((current) => [
      saved,
      ...current.filter((expense) => expense.id !== saved.id),
    ]);
  }

  return (
    <div className="space-y-5">
      {error && <p role="alert">{error}</p>}
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          setLoading(true);
          setReload((value) => value + 1);
        }}
      >
        Refresh expenses
      </button>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
        {loading ? (
          <p role="status">Loading expenses...</p>
        ) : (
          <ExpenseForm onSave={handleSave} />
        )}
        <ExpenseList expenses={expenses} />
      </div>
    </div>
  );
}
