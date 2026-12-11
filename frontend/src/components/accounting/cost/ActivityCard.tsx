"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { ActivityTotal } from "@/types/accounting";
import { formatMoney, formatNumber } from "@/lib/format";

type ActivityCardProps = {
  activity: ActivityTotal;
};

export default function ActivityCard({ activity }: ActivityCardProps) {
  const { t } = useTranslation();
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h3 className="text-[15px] font-semibold text-slate-900">{activity.name}</h3>
          <p className="text-xs text-slate-500">{activity.share}% {t("acct.ofTotalCost")}</p>
        </div>
        <p className="text-[18px] font-bold text-slate-900">{formatMoney(activity.total)}</p>
      </div>

      <dl className="grid grid-cols-2 gap-x-5 gap-y-2 px-5 py-4 text-[13px]">
        <div className="flex justify-between">
          <dt className="text-slate-500">{t("acct.direct")}</dt>
          <dd className="font-medium text-slate-900">{formatNumber(activity.direct)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">{t("acct.shared")}</dt>
          <dd className="font-medium text-slate-900">{formatNumber(activity.indirect)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">{t("acct.fixed")}</dt>
          <dd className="font-medium text-slate-900">{formatNumber(activity.fixed)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">{t("accounting.variableCosts")}</dt>
          <dd className="font-medium text-slate-900">{formatNumber(activity.variable)}</dd>
        </div>
      </dl>

      <ul className="divide-y divide-slate-100 border-t border-slate-100">
        {activity.lines.map((line) => (
          <li key={line.id} className="flex items-start justify-between gap-3 px-5 py-2 text-[13px]">
            <div>
              <p className="text-slate-800">{line.label}</p>
              <p className="text-xs text-slate-400">
                {line.date} · {line.accountCode} {line.accountName} ·{" "}
                {line.kind === "direct" ? t("acct.direct") : t("acct.shared")}
              </p>
            </div>
            <span className="whitespace-nowrap tabular-nums text-slate-900">{formatNumber(line.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
