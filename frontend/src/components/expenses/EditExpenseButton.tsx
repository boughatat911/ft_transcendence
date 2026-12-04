"use client";

import type { Expense } from "@/types/expense";

type EditExpenseButtonProps = {
  expense: Expense;
  onEdit: (expense: Expense) => void;
};

export default function EditExpenseButton({ expense, onEdit }: EditExpenseButtonProps) {
  function handleClick() {
    onEdit(expense);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="text-[12px] font-medium text-slate-600 hover:underline"
    >
      Edit
    </button>
  );
}
