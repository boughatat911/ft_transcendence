import type { Activity, DistributionRow } from "@/types/accounting";
import { getRowAmount } from "@/lib/costAccounting";
import { formatNumber } from "@/lib/format";

type DistributionRowsProps = {
  title: string;
  rows: DistributionRow[];
  activities: Activity[];
};

const cellClass = "px-4 py-2 text-slate-700";
const cellRightClass = "px-4 py-2 text-right tabular-nums text-slate-900";

export default function DistributionRows({ title, rows, activities }: DistributionRowsProps) {
  return (
    <tbody className="divide-y divide-slate-100 border-t border-slate-200">
      <tr>
        <td
          colSpan={activities.length + 2}
          className="bg-slate-50/60 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          {title}
        </td>
      </tr>
      {rows.map((row) => (
        <tr key={row.id}>
          <td className={cellClass}>
            <span className="mr-2 font-mono text-xs text-slate-500">{row.accountCode}</span>
            {row.accountName}
          </td>
          {activities.map((activity) => (
            <td key={activity.id} className={cellRightClass}>
              {getRowAmount(row, activity.id) > 0 && formatNumber(getRowAmount(row, activity.id))}
            </td>
          ))}
          <td className={`${cellRightClass} font-semibold`}>{formatNumber(row.total)}</td>
        </tr>
      ))}
    </tbody>
  );
}
