"use client";

import type { TopSupplier } from "./types";
import { useTranslation } from "@/i18n/TranslationContext";

type Props = {
  suppliers: TopSupplier[];
};

export default function TopSuppliers({ suppliers }: Props) {
  const { t } = useTranslation();
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card p-5">
      <h3 className="text-[14.5px] font-semibold text-slate-900">{t("purch.topSuppliers.title")}</h3>
      <p className="mt-0.5 text-xs text-slate-500">{t("purch.topSuppliers.subtitle")}</p>
      <div className="mt-4 space-y-3">
        {suppliers.map((s) => (
          <div key={s.name} className="flex items-center gap-3">
            <span className="w-32 text-[12.5px] text-slate-700 truncate">{s.name}</span>
            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-indigo-600" style={{ width: `${s.pct}%` }} />
            </div>
            <span className="text-[12px] font-semibold text-slate-600">{s.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}