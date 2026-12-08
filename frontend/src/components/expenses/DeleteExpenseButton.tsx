"use client";

import { useState } from "react";
import type { Expense } from "@/types/expense";
import { getApiBase } from "@/utils/api";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

type DeleteExpenseButtonProps = {
  expense: Expense;
  onDeleted: (id: string) => void;
};

export default function DeleteExpenseButton({ expense, onDeleted }: DeleteExpenseButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { toast } = useToast();

  async function executeDelete() {
    setShowConfirm(false);
    setIsDeleting(true);
    try {
      const response = await fetch(`${getApiBase()}/expenses/${expense.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        toast("Could not delete this expense", "error");
        return;
      }
      toast("Expense deleted", "success");
      onDeleted(expense.id);
    } catch {
      toast("The server is not reachable", "error");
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
        {isDeleting ? "Deleting..." : "Delete"}
      </button>
      <ConfirmDialog
        open={showConfirm}
        title="Delete expense"
        description={<>Delete <strong>{expense.categoryName}</strong> ({expense.amountTTC} MAD)? This cannot be undone.</>}
        confirmLabel="Delete"
        tone="red"
        onConfirm={executeDelete}
        onCancel={() => setShowConfirm(false)}
      />
    </span>
  );
}
