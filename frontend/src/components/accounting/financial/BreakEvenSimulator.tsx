"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";
import { getBreakEvenSales } from "@/lib/financialManagement";
import { formatMoney } from "@/lib/format";
import ReportPanel from "@/components/accounting/ReportPanel";

type BreakEvenSimulatorProps = {
  fixedCosts: number;
};

export default function BreakEvenSimulator({ fixedCosts }: BreakEvenSimulatorProps) {
  const [marginRate, setMarginRate] = useState("30");

  function handleMarginRateChange(e: ChangeEvent<HTMLInputElement>) {
    setMarginRate(e.target.value);
  }

  const rate = Number(marginRate);
  const breakEvenSales = getBreakEvenSales(fixedCosts, rate);

  return (
    <ReportPanel
      title="Break-even point"
      description="How much you must sell, in this period, to pay all your fixed costs."
    >
      <div className="space-y-4 p-5 text-[13px]">
        <div className="space-y-1.5">
          <p className="font-medium text-slate-800">Your margin rate</p>
          <p className="text-xs text-slate-500">
            Out of every 100 MAD you sell, how much is left after paying for the goods you sold and the
            other variable costs? (e.g. you buy at 70 and sell at 100 → 30%)
          </p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="100"
              value={marginRate}
              onChange={handleMarginRateChange}
              className="h-10 w-24 rounded-lg border border-slate-200 px-3 text-[13.5px]"
            />
            <span className="text-slate-500">%</span>
          </div>
        </div>

        {rate > 0 ? (
          <div className="rounded-lg bg-indigo-50 px-4 py-3 text-indigo-900">
            <p>
              Your fixed costs are <strong>{formatMoney(fixedCosts)}</strong>. With a margin of{" "}
              <strong>{rate}%</strong>, you must sell at least
            </p>
            <p className="mt-1 text-[22px] font-bold">{formatMoney(breakEvenSales)}</p>
            <p className="mt-1 text-xs text-indigo-700">
              Below this amount you lose money; above it, you make a profit. Calculation: fixed costs ÷ margin
              rate = {formatMoney(fixedCosts)} ÷ {rate}%.
            </p>
          </div>
        ) : (
          <p className="text-red-600">Enter a margin rate greater than 0.</p>
        )}

        <p className="text-xs text-slate-400">
          Once the Sales data is connected, your real margin rate will be calculated automatically.
        </p>
      </div>
    </ReportPanel>
  );
}
