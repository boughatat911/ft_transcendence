"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { Receipt } from "@/types/accounting"; // local file
import { formatMoney, formatNumber } from "@/lib/format"; // local file
import ReportPanel from "@/components/accounting/ReportPanel"; // local file
import StatCard from "@/components/accounting/StatCard"; // local file

type MoneyInTabProps = {
  receipts: Receipt[];
  moneyIn: number;
  customersOwe: number;
};

const headClass = "px-4 py-2.5 text-left font-semibold text-slate-600";
const headRightClass = "px-4 py-2.5 text-right font-semibold text-slate-600";
const cellClass = "px-4 py-2 text-slate-700";
const cellRightClass = "px-4 py-2 text-right tabular-nums text-slate-900";

export default function MoneyInTab({ receipts, moneyIn, customersOwe }: MoneyInTabProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard
          title={t("acct.moneyInThisPeriod")}
          value={formatMoney(moneyIn)}
          hint={t("acct.moneyInHint")}
        />
        <StatCard
          title={t("accounting.customersOweYou")}
          value={formatMoney(customersOwe)}
          hint={t("acct.salesNotPaidYet")}
        />
      </div>

      <ReportPanel
        title={t("acct.moneyReceivedFromSales")}
        description={t("accounting.eachPayment")}
      >
        {receipts.length === 0 && (
          <p className="p-5 text-[13px] text-slate-500">{t("acct.noMoneyReceivedPeriod")}</p>
        )}
        {receipts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr>
                  <th className={headClass}>Date</th>
                  <th className={headClass}>Ref.</th>
                  <th className={headClass}>Label</th>
                  <th className={headClass}>Into</th>
                  <th className={headRightClass}>Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receipts.map((receipt) => (
                  <tr key={receipt.id}>
                    <td className={`${cellClass} whitespace-nowrap`}>{receipt.date}</td>
                    <td className={`${cellClass} text-slate-500`}>{receipt.reference}</td>
                    <td className={cellClass}>{receipt.label}</td>
                    <td className={cellClass}>{receipt.method === "cash" ? t("sales.cash") : t("extra.dashboard.bank")}</td>
                    <td className={cellRightClass}>{formatNumber(receipt.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </ReportPanel>
    </div>
  );
}
