"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { ActivityTotal } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import ReportPanel from "@/components/accounting/ReportPanel";

type ActivityBarsProps = {
  activities: ActivityTotal[];
};

export default function ActivityBars({ activities }: ActivityBarsProps) {
  const { t } = useTranslation();
  return (
    <ReportPanel title={t("acct.costPerActivity")} description={t("acct.howTotalCostShared")}>
      <div className="space-y-3 p-5">
        {activities.length === 0 && (
          <p className="text-[13px] text-slate-500">{t("acct.noCostsInPeriod")}</p>
        )}
        {activities.map((activity) => (
          <div key={activity.id} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="font-medium text-slate-700">{activity.name}</span>
              <span className="text-slate-900">
                <span className="font-semibold">{formatMoney(activity.total)}</span>
                <span className="ml-2 text-slate-400">{activity.share}%</span>
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-sky-500"
                style={{ width: `${activity.share}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </ReportPanel>
  );
}
