"use client";

import { useTranslation } from "@/i18n/TranslationContext";
import { useState } from "react"; // package
import type { ChangeEvent, FormEvent } from "react"; // package
import type { InventoryValue, StockCount } from "@/types/accounting"; // local file
import { getApiBase } from "@/utils/api"; // local file
import { formatMoney } from "@/lib/format"; // local file

type StockCountFormProps = {
  inventoryValue: InventoryValue;
  onSaved: (saved: StockCount) => void;
};

type ApiProblem = {
  message?: string | string[];
};

const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] " +
  "focus:border-indigo-400 focus:outline-none";

export default function StockCountForm({ inventoryValue, onSaved }: StockCountFormProps) {
  const { t } = useTranslation();
  // The date starts on today, so the value starts with what the inventory says (the owner can change it).
  const [countDate, setCountDate] = useState(inventoryValue.date);
  const [stockValue, setStockValue] = useState(String(inventoryValue.value));
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function handleDateChange(e: ChangeEvent<HTMLInputElement>) {
    setCountDate(e.target.value);
  }

  function handleValueChange(e: ChangeEvent<HTMLInputElement>) {
    setStockValue(e.target.value);
  }

  function handleUseInventory() {
    setStockValue(String(inventoryValue.value));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSuccessMessage("");

    if (stockValue === "") {
      setErrorMessage(t("acct.enterStockValue"));
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    try {
      const response = await fetch(`${getApiBase()}/expenses/accounting/stock-counts`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countDate: countDate, stockValue: Number(stockValue) }),
      });
      if (!response.ok) {
        const problem: ApiProblem = await response.json();
        if (typeof problem.message === "string") {
          setErrorMessage(problem.message);
        } else {
          setErrorMessage(t("acct.checkStockValueDate"));
        }
        return;
      }
      const saved: StockCount = await response.json();
      onSaved(saved);
      setStockValue("");
      setSuccessMessage(t("acct.stockCountSaved"));
    } catch {
      setErrorMessage(t("acct.couldNotSaveStockCount"));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 self-start rounded-[14px] border border-slate-200 bg-white p-5 shadow-card"
    >
      <div>
        <h2 className="text-[15px] font-semibold text-slate-900">{t("acct.recordStockCount")}</h2>
        <p className="text-[13px] text-slate-600">
          The value of the goods in your shop, at purchase price. A count on your start date is
          your opening stock; a count on 31 Dec closes the year.
        </p>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-slate-500">{t("acct.countDate")}</span>
        <input type="date" value={countDate} onChange={handleDateChange} className={inputClass} />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-xs text-slate-500">{t("acct.stockValueMad")}</span>
        <input
          type="number"
          min="0"
          step="0.01"
          value={stockValue}
          onChange={handleValueChange}
          className={inputClass}
        />
      </label>

      {countDate === inventoryValue.date && (
        <p className="-mt-2 text-xs text-slate-500">
          {t("acct.fromInventoryToday", { value: formatMoney(inventoryValue.value), count: inventoryValue.productCount })}{" "}
          <button type="button" onClick={handleUseInventory} className="font-medium text-indigo-600 hover:underline">
            {t("acct.useThisValue")}
          </button>
        </p>
      )}

      {errorMessage && <p className="text-[13px] font-medium text-red-600">{errorMessage}</p>}
      {successMessage && <p className="text-[13px] font-medium text-emerald-600">✓ {successMessage}</p>}

      <button
        type="submit"
        disabled={isSaving}
        className="h-10 w-full rounded-lg bg-indigo-600 text-[13.5px] font-semibold text-white
          hover:bg-indigo-700 disabled:opacity-60"
      >
        {t("acct.saveStockCount")}
      </button>
    </form>
  );
}
