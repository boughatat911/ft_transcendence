"use client";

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
  const [breakEven, setBreakEven] = useState<BreakEven | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadBreakEven() {
      try {
        const result = await fetchBreakEven(period);
        setBreakEven(result);
      } catch {
        setLoadError("Could not load the break-even point.");
      }
    }
    loadBreakEven();
  }, [period]);

  if (loadError !== "") {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  if (breakEven === null) {
    return <p className="text-[13px] text-slate-500">Loading the break-even point...</p>;
  }

  const hasBreakEven = breakEven.marginRate > 0;

  return (
    <ReportPanel
      title="Break-even point"
      description="How much you must sell, in this period, to pay all your costs (amounts in MAD, VAT excluded)."
    >
      <StatementLine label="Sales" amount={breakEven.sales} isTotal={false} />
      <StatementLine label="− Goods bought for resale" amount={breakEven.goodsPurchases} isTotal={false} />
      <StatementLine label="− Variable expenses" amount={breakEven.variableExpenses} isTotal={false} />
      <StatementLine label="= Margin on variable costs" amount={breakEven.margin} isTotal={true} />
      <StatementLine label="Fixed costs" amount={breakEven.fixedCosts} isTotal={false} />

      <div className="p-5">
        {hasBreakEven ? (
          <div className="rounded-lg bg-indigo-50 px-4 py-3 text-[13px] text-indigo-900">
            <p>
              Your margin rate is <strong>{breakEven.marginRate}%</strong>. To pay your fixed costs you must sell at
              least
            </p>
            <p className="mt-1 text-[22px] font-bold">{formatMoney(breakEven.breakEvenSales)}</p>
            <p className="mt-1 text-xs text-indigo-700">
              Calculation: fixed costs ÷ margin rate = {formatMoney(breakEven.fixedCosts)} ÷{" "}
              {breakEven.marginRate}%.{" "}
              {breakEven.isReached ? "✓ Reached: you make a profit." : "Not reached yet: you are losing money."}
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
