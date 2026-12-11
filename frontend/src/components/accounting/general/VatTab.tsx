"use client";

import type { VatMonth } from "@/types/accounting"; // local file
import { formatNumber } from "@/lib/format"; // local file
import ReportPanel from "@/components/accounting/ReportPanel"; // local file
import { useTranslation } from "@/i18n/TranslationContext";

type VatTabProps = {
  months: VatMonth[];
};

const headClass = "px-4 py-2.5 text-left font-semibold text-slate-600";
const headRightClass = "px-4 py-2.5 text-right font-semibold text-slate-600";
const cellClass = "px-4 py-2 text-slate-700";
const cellRightClass = "px-4 py-2 text-right tabular-nums text-slate-900";

export default function VatTab({ months }: VatTabProps) {
  const { t } = useTranslation();
  return (
    <ReportPanel
      title={t("acct.vatMonthlyDeclaration")}
      description={t("acct.vatMonthlyDesc")}
    >
      {months.length === 0 && <p className="p-5 text-[13px] text-slate-500">{t("acct.vatNoData")}</p>}
      {months.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-50">
              <tr>
                <th className={headClass}>{t("acct.vatMonth")}</th>
                <th className={headRightClass}>{t("acct.vatOnSales")}</th>
                <th className={headRightClass}>{t("acct.vatRecoverableEquipment")}</th>
                <th className={headRightClass}>{t("acct.vatRecoverableExpenses")}</th>
                <th className={headRightClass}>{t("acct.vatCreditFromLastMonth")}</th>
                <th className={headRightClass}>{t("acct.vatDue")}</th>
                <th className={headRightClass}>{t("acct.vatCreditForNextMonth")}</th>
                <th className={headClass}>{t("common.status")}</th>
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
                  <td className={cellClass}>{month.isClosed ? t("acct.vatSettled") : t("acct.vatInProgress")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ReportPanel>
  );
}
