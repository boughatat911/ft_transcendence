"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import { useEffect, useState } from "react"; // package
import type { BreakEven } from "@/types/accounting"; // local file
import { fetchBreakEven } from "@/lib/expenseApi"; // local file
import { formatMoney } from "@/lib/format"; // local file
import ReportPanel from "@/components/accounting/ReportPanel"; // local file
import StatementLine from "@/components/accounting/statements/StatementLine"; // local file

type BreakEvenPanelProps = {
  period: string;
};

export default function BreakEvenPanel({ period }: BreakEvenPanelProps) {
  const { t } = useTranslation();
  const [breakEven, setBreakEven] = useState<BreakEven | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadBreakEven() {
      try {
        const result = await fetchBreakEven(period);
        setBreakEven(result);
      } catch {
        setLoadError(t("accounting.couldNotLoadBreakEven"));
      }
    }
    loadBreakEven();
  }, [period]);

  if (loadError !== "") {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  if (breakEven === null) {
    return <p className="text-[13px] text-slate-500">{t("acct.loadingBreakEven")}</p>;
  }

  const hasBreakEven = breakEven.marginRate > 0;

  return (
    <ReportPanel
      title={t("accounting.breakEvenPoint")}
      description={t("acct.breakEvenDesc")}
    >
      <StatementLine label={t("acct.sales")} amount={breakEven.sales} isTotal={false} />
      <StatementLine label="− Goods bought for resale" amount={breakEven.goodsPurchases} isTotal={false} />
      {breakEven.stockChange !== 0 && (
        <StatementLine label="− Change in stock (opening − closing)" amount={breakEven.stockChange} isTotal={false} />
      )}
      <StatementLine label="− Variable expenses" amount={breakEven.variableExpenses} isTotal={false} />
      <StatementLine label={t("acct.marginOnVariableCosts")} amount={breakEven.margin} isTotal={true} />
      <StatementLine label={t("accounting.fixedCosts")} amount={breakEven.fixedCosts} isTotal={false} />

      <div className="p-5">
        {hasBreakEven ? (
          <div className="rounded-lg bg-indigo-50 px-4 py-3 text-[13px] text-indigo-900">
            <p>
              {t("acct.marginRateIs")} <strong>{breakEven.marginRate}%</strong>. {t("acct.toPayFixedCosts")}
            </p>
            <p className="mt-1 text-[22px] font-bold">{formatMoney(breakEven.breakEvenSales)}</p>
            <p className="mt-1 text-xs text-indigo-700">
              {t("acct.breakEvenCalc", { fixed: formatMoney(breakEven.fixedCosts), rate: breakEven.marginRate })}{" "}
              {breakEven.isReached ? t("acct.breakEvenReached") : t("acct.breakEvenNotReached")}
            </p>
          </div>
        ) : (
          <p className="rounded-lg bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
            No break-even point: your sales do not cover your variable costs yet, so selling more of the same
            way does not pay your fixed costs.
          </p>
        )}
      </div>
    </ReportPanel>
  );
}
