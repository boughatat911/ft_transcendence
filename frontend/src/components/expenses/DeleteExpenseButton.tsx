"use client";

import { useState } from "react";
import type { Expense } from "@/types/expense";
import { getApiBase } from "@/utils/api";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useTranslation } from "@/i18n/TranslationContext";

type DeleteExpenseButtonProps = {
  expense: Expense;
  onDeleted: (id: string) => void;
};

export default function DeleteExpenseButton({ expense, onDeleted }: DeleteExpenseButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  async function executeDelete() {
    setShowConfirm(false);
    setIsDeleting(true);
    try {
      const response = await fetch(`${getApiBase()}/expenses/${expense.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        toast(t("expenses.couldNotDeleteExpense"), "error");
        return;
      }
      toast(t("expenses.expenseDeleted"), "success");
      onDeleted(expense.id);
    } catch {
      toast(t("expenses.serverNotReachable"), "error");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => setShowConfirm(true)}
        disabled={isDeleting}
        className="text-[12px] font-medium text-red-600 hover:underline disabled:opacity-60"
      >
        {isDeleting ? t("common.deleting") : t("common.delete")}
      </button>
      <ConfirmDialog
        open={showConfirm}
        title={t("expenses.deleteExpense")}
        description={<>{t("common.delete")} <strong>{expense.categoryName}</strong> ({expense.amountTTC} MAD)? {t("expenses.cannotBeUndone")}</>}
        confirmLabel={t("common.delete")}
        tone="red"
        onConfirm={executeDelete}
        onCancel={() => setShowConfirm(false)}
      />
    </span>
  );
}
