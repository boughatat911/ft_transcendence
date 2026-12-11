"use client";

import type { ChangeEvent } from "react";
import type { CostCenter } from "@/types/expense";
import { useTranslation } from "@/i18n/TranslationContext";

type SplitRowProps = {
  center: CostCenter;
  percentage: string;
  amount: number;
  onPercentChange: (centerId: string, value: string) => void;
};

export default function SplitRow({ center, percentage, amount, onPercentChange }: SplitRowProps) {
  const { t } = useTranslation();
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    onPercentChange(center.id, e.target.value);
  }

  return (
    <div className="flex items-center gap-3">
      <span className="w-32 text-[13px] text-slate-700">{center.name}</span>
      <input
        type="number"
        min="0"
        max="100"
        value={percentage}
        onChange={handleChange}
        placeholder="0"
        className="h-9 w-20 rounded-lg border border-slate-200 px-2 text-right text-[13px]"
      />
      <span className="text-[13px] text-slate-500">{t("empExp.percentSign")}</span>
      <span className="ml-auto text-[13px] text-slate-600">{amount} {t("empExp.madSuffix")}</span>
    </div>
  );
}
