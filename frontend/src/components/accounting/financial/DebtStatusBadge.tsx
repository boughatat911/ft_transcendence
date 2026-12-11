"use client";

import { useTranslation } from '@/i18n/TranslationContext';
import type { Debt } from "@/types/accounting";

type DebtStatusBadgeProps = {
  debt: Debt;
};

export default function DebtStatusBadge({ debt }: DebtStatusBadgeProps) {
  const { t } = useTranslation();
  if (debt.status === "overdue") {
    return (
      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">
        {-debt.daysLeft} days late
      </span>
    );
  }

  if (debt.status === "week") {
    return (
      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
        {debt.daysLeft === 0 ? t("acct.dueToday") : t("acct.inDays", { count: debt.daysLeft })}
      </span>
    );
  }

  return (
    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
      In {debt.daysLeft} days
    </span>
  );
}
