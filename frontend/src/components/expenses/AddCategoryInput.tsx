"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import { costBehaviorOptions, expenseAccountOptions, vatRateOptions } from "@/data/expenseOptions";
import ChoiceGroup from "@/components/expenses/ChoiceGroup";
import { useTranslation } from "@/i18n/TranslationContext";

type AddCategoryInputProps = {
  onAdd: (name: string, accountCode: string, vatRate: number, behavior: string) => void;
};

export default function AddCategoryInput({ onAdd }: AddCategoryInputProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [accountCode, setAccountCode] = useState("618");
  const [vatRate, setVatRate] = useState("20");
  const [behavior, setBehavior] = useState("variable");

  function handleOpen() {
    setIsOpen(true);
  }

  function handleCancel() {
    setName("");
    setAccountCode("618");
    setVatRate("20");
    setBehavior("variable");
    setIsOpen(false);
  }

  function handleNameChange(e: ChangeEvent<HTMLInputElement>) {
    setName(e.target.value);
  }

  function handleAccountSelect(value: string) {
    setAccountCode(value);
  }

  function handleVatRateSelect(value: string) {
    setVatRate(value);
  }

  function handleBehaviorSelect(value: string) {
    setBehavior(value);
  }

  function handleAdd() {
    const cleanName = name.trim();
    if (cleanName === "") {
      return;
    }
    onAdd(cleanName, accountCode, Number(vatRate), behavior);
    handleCancel();
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        className="text-[13px] font-medium text-indigo-600 hover:underline"
      >
        + {t("expenses.addCategory")}
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-slate-100 bg-slate-50 p-3">
      <input
        type="text"
        value={name}
        onChange={handleNameChange}
        placeholder={t("empExp.categoryPlaceholder")}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px]"
      />
      <p className="text-xs text-slate-500">{t("empExp.accountTypeLabel")}</p>
      <ChoiceGroup
        options={expenseAccountOptions}
        selectedValue={accountCode}
        onSelect={handleAccountSelect}
      />
      <p className="text-xs text-slate-500">{t("empExp.vatRateLabel")}</p>
      <ChoiceGroup options={vatRateOptions} selectedValue={vatRate} onSelect={handleVatRateSelect} />
      <p className="text-xs text-slate-500">{t("empExp.behaviorLabel")}</p>
      <ChoiceGroup options={costBehaviorOptions} selectedValue={behavior} onSelect={handleBehaviorSelect} />
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={handleAdd}
          className="h-10 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white hover:bg-indigo-700"
        >
          {t("empExp.addButton")}
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="h-10 rounded-lg px-3 text-[13px] text-slate-500 hover:bg-slate-100"
        >
          {t("common.cancel")}
        </button>
      </div>
    </div>
  );
}
