import type { VatMonth } from "@/types/accounting"; // local file
import { formatNumber } from "@/lib/format"; // local file
import ReportPanel from "@/components/accounting/ReportPanel"; // local file

type VatTabProps = {
  months: VatMonth[];
};

const headClass = "px-4 py-2.5 text-left font-semibold text-slate-600";
const headRightClass = "px-4 py-2.5 text-right font-semibold text-slate-600";
const cellClass = "px-4 py-2 text-slate-700";
const cellRightClass = "px-4 py-2 text-right tabular-nums text-slate-900";

export default function VatTab({ months }: VatTabProps) {
  return (
    <ReportPanel
      title="Monthly VAT declaration"
      description="VAT on your sales minus the VAT you can recover (amounts in MAD). A finished month is settled on its last day: you pay the VAT due, or keep a credit for next month."
    >
      {months.length === 0 && <p className="p-5 text-[13px] text-slate-500">No VAT yet.</p>}
      {months.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-50">
              <tr>
                <th className={headClass}>Month</th>
                <th className={headRightClass}>VAT on sales (4455)</th>
                <th className={headRightClass}>Recoverable: equipment (34551)</th>
                <th className={headRightClass}>Recoverable: expenses (34552)</th>
                <th className={headRightClass}>Credit from last month</th>
                <th className={headRightClass}>VAT due (4456)</th>
                <th className={headRightClass}>Credit for next month (3456)</th>
                <th className={headClass}>Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {months.map((month) => (
                <tr key={month.period}>
                  <td className={`${cellClass} whitespace-nowrap`}>{month.period}</td>
                  <td className={cellRightClass}>{formatNumber(month.vatCharged)}</td>
                  <td className={cellRightClass}>{formatNumber(month.vatRecoverableOnAssets)}</td>
                  <td className={cellRightClass}>{formatNumber(month.vatRecoverableOnExpenses)}</td>
                  <td className={cellRightClass}>{formatNumber(month.creditFromLastMonth)}</td>
                  <td className={`${cellRightClass} font-semibold`}>{formatNumber(month.vatDue)}</td>
                  <td className={cellRightClass}>{formatNumber(month.creditToNextMonth)}</td>
                  <td className={cellClass}>{month.isClosed ? "Settled" : "In progress"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ReportPanel>
  );
}
