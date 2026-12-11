"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { FixedAsset } from "@/types/accounting";
import { formatNumber } from "@/lib/format";
import ReportPanel from "@/components/accounting/ReportPanel";

type FixedAssetsTabProps = {
  assets: FixedAsset[];
  currentYear: string;
};

const headClass = "px-4 py-2.5 text-left font-semibold text-slate-600";
const headRightClass = "px-4 py-2.5 text-right font-semibold text-slate-600";
const cellClass = "px-4 py-2 text-slate-700";
const cellRightClass = "px-4 py-2 text-right tabular-nums text-slate-900";

export default function FixedAssetsTab({ assets, currentYear }: FixedAssetsTabProps) {
  const { t } = useTranslation();
  return (
    <ReportPanel
      title={t("accounting.fixedAssets")}
      description={t("acct.fixedAssetsDesc")}
    >
      {assets.length === 0 && <p className="p-5 text-[13px] text-slate-500">{t("acct.noEquipmentYet")}</p>}
      {assets.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-50">
              <tr>
                <th className={headClass}>Equipment</th>
                <th className={headClass}>{t("acct.boughtOn")}</th>
                <th className={headRightClass}>Cost</th>
                <th className={headRightClass}>{t("acct.yearsRate")}</th>
                <th className={headRightClass}>{t("acct.perYear")}</th>
                <th className={headRightClass}>{currentYear} (on 31 Dec)</th>
                <th className={headRightClass}>{t("acct.alreadyDepreciated")}</th>
                <th className={headRightClass}>{t("acct.netValue")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets.map((asset) => (
                <tr key={asset.id}>
                  <td className={cellClass}>
                    <span className="mr-2 font-mono text-xs text-slate-500">{asset.accountCode}</span>
                    {asset.name}
                  </td>
                  <td className={`${cellClass} whitespace-nowrap`}>{asset.purchaseDate}</td>
                  <td className={cellRightClass}>{formatNumber(asset.cost)}</td>
                  <td className={cellRightClass}>
                    {asset.depreciationRate > 0 ? `${asset.depreciationRate} %` : asset.usefulLifeYears}
                  </td>
                  <td className={cellRightClass}>{formatNumber(asset.yearlyDepreciation)}</td>
                  <td className={cellRightClass}>{formatNumber(asset.thisYearDepreciation)}</td>
                  <td className={cellRightClass}>{formatNumber(asset.accumulatedDepreciation)}</td>
                  <td className={`${cellRightClass} font-semibold`}>{formatNumber(asset.netValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ReportPanel>
  );
}
