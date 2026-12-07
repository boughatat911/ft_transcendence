"use client";

import { useState } from "react";
import type { Expense } from "@/types/expense";
import { getApiBase } from "@/utils/api";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

type DeleteExpenseButtonProps = {
  expense: Expense;
  onDeleted: (id: string) => void;
};

export default function DeleteExpenseButton({ expense, onDeleted }: DeleteExpenseButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  async function executeDelete() {
    setShowConfirm(false);
    setIsDeleting(true);
    try {
      const response = await fetch(`${getApiBase()}/expenses/${expense.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        setErrorMessage("Could not delete this expense.");
        return;
      }
      onDeleted(expense.id);
    } catch {
      setErrorMessage("The server is not reachable.");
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
      {errorMessage !== "" && <span className="text-xs text-red-600">{errorMessage}</span>}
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
