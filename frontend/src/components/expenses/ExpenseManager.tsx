"use client";

import { useState } from "react";
import type { Expense } from "@/types/expense";
import ExpenseForm from "@/components/expenses/ExpenseForm";
import ExpenseList from "@/components/expenses/ExpenseList";

export default function ExpenseManager() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  function handleSave(newExpense: Expense) {
    setExpenses([newExpense, ...expenses]);
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
      <ExpenseForm onSave={handleSave} />
      <ExpenseList expenses={expenses} />
    </div>
  );
}
