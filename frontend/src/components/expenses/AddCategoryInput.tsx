"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import { expenseAccountOptions } from "@/data/expenseOptions";
import ChoiceGroup from "@/components/expenses/ChoiceGroup";

type AddCategoryInputProps = {
  onAdd: (name: string, accountCode: string) => void;
};

export default function AddCategoryInput({ onAdd }: AddCategoryInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [accountCode, setAccountCode] = useState("618");

  function handleOpen() {
    setIsOpen(true);
  }

  function handleCancel() {
    setName("");
    setAccountCode("618");
    setIsOpen(false);
  }

  function handleNameChange(e: ChangeEvent<HTMLInputElement>) {
    setName(e.target.value);
  }

  function handleAccountSelect(value: string) {
    setAccountCode(value);
  }

  function handleAdd() {
    const cleanName = name.trim();
    if (cleanName === "") {
      return;
    }
    onAdd(cleanName, accountCode);
    handleCancel();
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={handleOpen}
        className="text-[13px] font-medium text-indigo-600 hover:underline"
      >
        + Add a category
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-slate-100 bg-slate-50 p-3">
      <input
        type="text"
        value={name}
        onChange={handleNameChange}
        placeholder="e.g. Cleaning"
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px]"
      />
      <p className="text-xs text-slate-500">What kind of expense is it closest to?</p>
      <ChoiceGroup
        options={expenseAccountOptions}
        selectedValue={accountCode}
        onSelect={handleAccountSelect}
      />
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={handleAdd}
          className="h-10 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white hover:bg-indigo-700"
        >
          Add
        </button>
        <button
          type="button"
          onClick={handleCancel}
          className="h-10 rounded-lg px-3 text-[13px] text-slate-500 hover:bg-slate-100"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
