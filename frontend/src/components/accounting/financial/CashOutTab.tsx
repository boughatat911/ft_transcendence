"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { MonthlyCashOut, PaymentMethodTotal } from "@/types/accounting";
import { formatMoney, formatNumber } from "@/lib/format";
import ReportPanel from "@/components/accounting/ReportPanel";

type CashOutTabProps = {
  methodTotals: PaymentMethodTotal[];
  paidOut: number;
  monthlyCashOut: MonthlyCashOut[];
};

const headClass = "px-4 py-2.5 text-left font-semibold text-slate-600";
const headRightClass = "px-4 py-2.5 text-right font-semibold text-slate-600";
const cellClass = "px-4 py-2 text-slate-700";
const cellRightClass = "px-4 py-2 text-right tabular-nums text-slate-900";

export default function CashOutTab({ methodTotals, paidOut, monthlyCashOut }: CashOutTabProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-5">
      <ReportPanel
        title={t("acct.moneyOutByPaymentMethod")}
        description={`Payments made in this period: ${formatMoney(paidOut)} (VAT included).`}
      >
        <div className="space-y-3 p-5">
          {methodTotals.length === 0 && (
            <p className="text-[13px] text-slate-500">{t("acct.noPaymentsPeriod")}</p>
          )}
          {methodTotals.map((total) => (
            <div key={total.method} className="space-y-1">
              <div className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className="font-medium text-slate-700">{total.label}</span>
                <span className="font-semibold text-slate-900">{formatMoney(total.amount)}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full bg-amber-500"
                  style={{ width: `${(total.amount / paidOut) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </ReportPanel>

      <ReportPanel
        title={t("acct.monthByMonth")}
        description={t("acct.cashOutDesc")}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-50">
              <tr>
                <th className={headClass}>Month</th>
                <th className={headRightClass}>Paid</th>
                <th className={headRightClass}>Planned</th>
                <th className={headRightClass}>Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {monthlyCashOut.map((row) => (
                <tr key={row.month}>
                  <td className={cellClass}>{row.label}</td>
                  <td className={cellRightClass}>{row.paid > 0 && formatNumber(row.paid)}</td>
                  <td className={`${cellRightClass} text-amber-700`}>
                    {row.planned > 0 && formatNumber(row.planned)}
                  </td>
                  <td className={`${cellRightClass} font-semibold`}>
                    {formatNumber(row.paid + row.planned)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ReportPanel>
    </div>
  );
}
