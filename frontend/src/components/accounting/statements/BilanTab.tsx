"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import { useEffect, useState } from "react"; // package
import type { BilanReport, ReportLine } from "@/types/accounting"; // local file
import { fetchBilan } from "@/lib/expenseApi"; // local file
import { formatNumber } from "@/lib/format"; // local file
import ReportPanel from "@/components/accounting/ReportPanel"; // local file
import StatementLine from "@/components/accounting/statements/StatementLine"; // local file
import StatementNote from "@/components/accounting/statements/StatementNote"; // local file

type BilanTabProps = {
  year: number;
};

type BilanSectionProps = {
  title: string;
  lines: ReportLine[];
  total: number;
};

// One block of the Bilan (for example "Current assets"): its lines, then its total.
function BilanSection({ title, lines, total }: BilanSectionProps) {
  return (
    <>
      <p className="px-5 pt-4 text-xs font-semibold uppercase text-slate-500">{title}</p>
      {lines.length === 0 && <p className="px-5 py-2 text-[13px] text-slate-400">None</p>}
      {lines.map((line) => (
        <StatementLine key={line.code} label={`${line.code} ${line.label}`} amount={line.amount} isTotal={false} />
      ))}
      <StatementLine label={`Total ${title.toLowerCase()}`} amount={total} isTotal={true} />
    </>
  );
}

export default function BilanTab({ year }: BilanTabProps) {
  const { t } = useTranslation();
  const [report, setReport] = useState<BilanReport | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadBilan() {
      try {
        const bilan = await fetchBilan(year);
        setReport(bilan);
      } catch {
        setLoadError(t("accounting.couldNotLoadBilan"));
      }
    }
    loadBilan();
  }, [year]);

  if (loadError !== "") {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  if (report === null) {
    return <p className="text-[13px] text-slate-500">{t("acct.loadingBilan")}</p>;
  }

  const fixedAssetLines = report.fixedAssets.map((asset) => ({
    code: asset.code,
    label: `${asset.label} (gross ${formatNumber(asset.gross)} − depreciation ${formatNumber(asset.depreciation)})`,
    amount: asset.net,
  }));

  return (
    <div className="flex flex-col gap-4">
      <StatementNote isProvisional={report.isProvisional} note={report.stockNote} />

      {report.isBalanced ? (
        <p className="text-[13px] font-medium text-emerald-700">✓ Balanced: assets = equity and liabilities</p>
      ) : (
        <p className="text-[13px] font-medium text-red-600">✗ Not balanced: please check your entries</p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <ReportPanel title={t("acct.assetsOn", { date: report.date })} description={t("acct.whatShopHas")}>
          <BilanSection title={t("accounting.fixedAssets")} lines={fixedAssetLines} total={report.fixedAssetsTotal} />
          <BilanSection title={t("accounting.currentAssets")} lines={report.currentAssets} total={report.currentAssetsTotal} />
          <BilanSection title={t("acct.cash")} lines={report.cashAssets} total={report.cashAssetsTotal} />
          <div className="rounded-b-[14px] bg-slate-50">
            <StatementLine label={t("acct.totalAssets")} amount={report.assetsTotal} isTotal={true} />
          </div>
        </ReportPanel>

        <ReportPanel
          title={t("acct.equityLiabilitiesOn", { date: report.date })}
          description={t("acct.whereMoneyCameFrom")}
        >
          <BilanSection title={t("acct.equity")} lines={report.equity} total={report.equityTotal} />
          <BilanSection
            title={t("accounting.currentLiabilities")}
            lines={report.currentLiabilities}
            total={report.currentLiabilitiesTotal}
          />
          <BilanSection title={t("acct.bankOverdraft")} lines={report.cashLiabilities} total={report.cashLiabilitiesTotal} />
          <div className="rounded-b-[14px] bg-slate-50">
            <StatementLine label={t("acct.totalEquityLiabilities")} amount={report.liabilitiesTotal} isTotal={true} />
          </div>
        </ReportPanel>
      </div>
    </div>
  );
}
