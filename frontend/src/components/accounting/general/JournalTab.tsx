"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { JournalEntry } from "@/types/accounting";
import { getJournalTotals } from "@/lib/generalAccounting";
import { formatNumber } from "@/lib/format";
import ReportPanel from "@/components/accounting/ReportPanel";

type JournalTabProps = {
  entries: JournalEntry[];
};

const headClass = "px-4 py-2.5 text-left font-semibold text-slate-600";
const headRightClass = "px-4 py-2.5 text-right font-semibold text-slate-600";
const cellClass = "px-4 py-2 text-slate-700";
const cellRightClass = "px-4 py-2 text-right tabular-nums text-slate-900";

export default function JournalTab({ entries }: JournalTabProps) {
  const { t } = useTranslation();
  const totals = getJournalTotals(entries);

  return (
    <ReportPanel title={t("accounting.journal")} description={t("acct.journalDesc")}>
      {entries.length === 0 && (
        <p className="p-5 text-[13px] text-slate-500">{t("acct.noEntriesPeriod")}</p>
      )}
      {entries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-50">
              <tr>
                <th className={headClass}>Date</th>
                <th className={headClass}>Ref.</th>
                <th className={headClass}>Label</th>
                <th className={headClass}>Account</th>
                <th className={headRightClass}>Debit</th>
                <th className={headRightClass}>Credit</th>
              </tr>
            </thead>

            {entries.map((entry) => (
              <tbody key={entry.id} className="border-t border-slate-200">
                {entry.lines.map((line, index) => (
                  <tr key={line.accountCode}>
                    <td className={`${cellClass} whitespace-nowrap`}>{index === 0 && entry.date}</td>
                    <td className={`${cellClass} text-slate-500`}>{index === 0 && entry.reference}</td>
                    <td className={cellClass}>{index === 0 && entry.label}</td>
                    <td className={line.credit > 0 ? `${cellClass} pl-10` : cellClass}>
                      <span className="mr-2 font-mono text-xs text-slate-500">{line.accountCode}</span>
                      {line.accountName}
                    </td>
                    <td className={cellRightClass}>{line.debit > 0 && formatNumber(line.debit)}</td>
                    <td className={cellRightClass}>{line.credit > 0 && formatNumber(line.credit)}</td>
                  </tr>
                ))}
              </tbody>
            ))}

            <tfoot className="border-t-2 border-slate-300 bg-slate-50 font-semibold">
              <tr>
                <td className={cellClass} colSpan={4}>
                  Total
                </td>
                <td className={cellRightClass}>{formatNumber(totals.debit)}</td>
                <td className={cellRightClass}>{formatNumber(totals.credit)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </ReportPanel>
  );
}
