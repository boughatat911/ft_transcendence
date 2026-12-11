"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { Activity, ActivityTotal, DistributionRow } from "@/types/accounting";
import { formatNumber } from "@/lib/format";
import ReportPanel from "@/components/accounting/ReportPanel";
import DistributionRows from "@/components/accounting/cost/DistributionRows";

type DistributionTableTabProps = {
  rows: DistributionRow[];
  activities: Activity[];
  activityTotals: ActivityTotal[];
  totalCost: number;
};

const headClass = "px-4 py-2.5 text-left font-semibold text-slate-600";
const headRightClass = "px-4 py-2.5 text-right font-semibold text-slate-600";
const cellClass = "px-4 py-2 text-slate-700";
const cellRightClass = "px-4 py-2 text-right tabular-nums text-slate-900";

export default function DistributionTableTab({
  rows,
  activities,
  activityTotals,
  totalCost,
}: DistributionTableTabProps) {
  const { t } = useTranslation();
  const directRows = rows.filter((row) => row.kind === "direct");
  const indirectRows = rows.filter((row) => row.kind === "indirect");

  function getActivityTotal(activityId: string): number {
    const found = activityTotals.find((activity) => activity.id === activityId);
    return found ? found.total : 0;
  }

  return (
    <ReportPanel
      title={t("acct.costDistributionTable")}
      description={t("accounting.eachCostByNature")}
    >
      {rows.length === 0 && <p className="p-5 text-[13px] text-slate-500">{t("acct.noCostsInPeriod")}</p>}
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-50">
              <tr>
                <th className={headClass}>Cost</th>
                {activities.map((activity) => (
                  <th key={activity.id} className={headRightClass}>
                    {activity.name}
                  </th>
                ))}
                <th className={headRightClass}>Total</th>
              </tr>
            </thead>

            {directRows.length > 0 && (
              <DistributionRows title={t("accounting.directCosts")} rows={directRows} activities={activities} />
            )}
            {indirectRows.length > 0 && (
              <DistributionRows title={t("acct.sharedCostsIndirect")} rows={indirectRows} activities={activities} />
            )}

            <tfoot className="border-t-2 border-slate-300 bg-slate-50 font-semibold">
              <tr>
                <td className={cellClass}>{t("acct.totalCost")}</td>
                {activities.map((activity) => (
                  <td key={activity.id} className={cellRightClass}>
                    {formatNumber(getActivityTotal(activity.id))}
                  </td>
                ))}
                <td className={cellRightClass}>{formatNumber(totalCost)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </ReportPanel>
  );
}
