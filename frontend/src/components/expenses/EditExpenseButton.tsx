"use client";

import type { Expense } from "@/types/expense";
import { useTranslation } from "@/i18n/TranslationContext";

type EditExpenseButtonProps = {
  expense: Expense;
  onEdit: (expense: Expense) => void;
};

export default function EditExpenseButton({ expense, onEdit }: EditExpenseButtonProps) {
  const { t } = useTranslation();

  function handleClick() {
    onEdit(expense);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="text-[12px] font-medium text-slate-600 hover:underline"
    >
      {t("common.edit")}
    </button>
  );
}
