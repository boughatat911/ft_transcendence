"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import type { Expense } from "@/types/expense";
import { paymentMethodOptions } from "@/data/expenseOptions";
import { getToday, toExpense } from "@/lib/expenseHelpers";
import { getApiBase } from "@/utils/api";
import ChoiceGroup from "@/components/expenses/ChoiceGroup";
import { useToast } from "@/components/ui/ToastProvider";
import { useTranslation } from "@/i18n/TranslationContext";

type MarkAsPaidFormProps = {
  expense: Expense;
  onPaid: (updated: Expense) => void;
};

export default function MarkAsPaidForm({ expense, onPaid }: MarkAsPaidFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [paidAt, setPaidAt] = useState(getToday());
  const [paymentMethod, setPaymentMethod] = useState(expense.paymentMethod);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  function handleOpen() {
    setIsOpen(true);
  }

  function handleCancel() {
    setIsOpen(false);
    setErrorMessage("");
  }

  function handlePaidAtChange(e: ChangeEvent<HTMLInputElement>) {
    setPaidAt(e.target.value);
  }

  function handleMethodSelect(value: string) {
    setPaymentMethod(value);
  }

  async function handleConfirm() {
    setIsSaving(true);
    try {
      const response = await fetch(`${getApiBase()}/expenses/${expense.id}/pay`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paidAt: paidAt, paymentMethod: paymentMethod }),
      });
      const data = await response.json();
      if (!response.ok) {
        const message = Array.isArray(data.message) ? data.message[0] : data.message;
        setErrorMessage(message || t("expenses.couldNotMarkAsPaid"));
        return;
      }
      toast(t("expenses.expenseMarkedPaid"), "success");
      onPaid(toExpense(data));
    } catch {
      toast(t("expenses.serverNotReachable"), "error");
    } finally {
      setIsSaving(false);
    }
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        className="text-[12px] font-medium text-indigo-600 hover:underline"
      >
        {t("expenses.markAsPaid")}
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-slate-100 bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{t("expenses.paidOn")}:</p>
      <input
        type="date"
        value={paidAt}
        min={expense.date}
        onChange={handlePaidAtChange}
        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px]"
      />
      <p className="text-xs text-slate-500">{t("expenses.how")}?</p>
      <ChoiceGroup
        options={paymentMethodOptions}
        selectedValue={paymentMethod}
        onSelect={handleMethodSelect}
      />
      {errorMessage !== "" && <p className="text-xs text-red-600">{errorMessage}</p>}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isSaving}
          className="h-9 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSaving ? t("common.saving") : t("common.confirm")}
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="h-9 rounded-lg px-3 text-[13px] text-slate-500 hover:bg-slate-100"
        >
          {t("common.cancel")}
        </button>
      </div>
    </div>
  );
}
