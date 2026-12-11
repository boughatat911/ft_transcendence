"use client";

import { useTranslation } from "@/i18n/TranslationContext";
import type { ChangeEvent } from "react";
import type { SelectOption } from "@/types/accounting";

type PeriodSelectProps = {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
};

export default function PeriodSelect({ options, value, onChange }: PeriodSelectProps) {
  const { t } = useTranslation();
  function handleChange(e: ChangeEvent<HTMLSelectElement>) {
    onChange(e.target.value);
  }

  return (
    <label className="flex items-center gap-2 text-[13px] text-slate-600">
      {t("acct.period")}
      <select
        value={value}
        onChange={handleChange}
        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px] text-slate-900"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
