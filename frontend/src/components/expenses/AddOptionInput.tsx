"use client";

import { useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { useTranslation } from "@/i18n/TranslationContext";

type AddOptionInputProps = {
  buttonLabel: string;
  placeholder: string;
  onAdd: (name: string) => void;
};

export default function AddOptionInput({ buttonLabel, placeholder, onAdd }: AddOptionInputProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");

  function handleOpen() {
    setIsOpen(true);
  }

  function handleCancel() {
    setName("");
    setIsOpen(false);
  }

  function handleNameChange(e: ChangeEvent<HTMLInputElement>) {
    setName(e.target.value);
  }

  function handleAdd() {
    const cleanName = name.trim();
    if (cleanName === "") {
      return;
    }
    onAdd(cleanName);
    setName("");
    setIsOpen(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  }

  return isOpen ? (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="text"
        value={name}
        onChange={handleNameChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-[13.5px]"
      />
      <button
        type="button"
        onClick={handleAdd}
        className="h-10 rounded-lg bg-indigo-600 px-4 text-[13px] font-medium text-white hover:bg-indigo-700"
      >
        {t("empExp.addOptionAdd")}
      </button>
      <button
        type="button"
        onClick={handleCancel}
        className="h-10 rounded-lg px-3 text-[13px] text-slate-500 hover:bg-slate-100"
      >
        {t("empExp.addOptionCancel")}
      </button>
    </div>
  ) : (
    <button
      type="button"
      onClick={handleOpen}
      className="text-[13px] font-medium text-indigo-600 hover:underline"
    >
      {buttonLabel}
    </button>
  );
}
