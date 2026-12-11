"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import type { CostGroup } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import { roundMoney } from "@/lib/expenseHelpers";
import ReportPanel from "@/components/accounting/ReportPanel";
import CostGroupList from "@/components/accounting/financial/CostGroupList";
import BreakEvenPanel from "@/components/accounting/financial/BreakEvenPanel";

type CostStructureTabProps = {
  fixedGroups: CostGroup[];
  variableGroups: CostGroup[];
  fixedCosts: number;
  variableCosts: number;
  period: string;
};

export default function CostStructureTab({
  fixedGroups,
  variableGroups,
  fixedCosts,
  variableCosts,
  period,
}: CostStructureTabProps) {
  const { t } = useTranslation();
  const totalCosts = roundMoney(fixedCosts + variableCosts);
  const fixedShare = totalCosts > 0 ? Math.round((fixedCosts / totalCosts) * 100) : 0;
  const variableShare = totalCosts > 0 ? 100 - fixedShare : 0;

  return (
    <div className="space-y-5">
      <ReportPanel
        title={t("acct.fixedOrVariable")}
        description={t("acct.totalCostsOfPeriod", { amount: formatMoney(totalCosts) })}
      >
        <div className="space-y-3 p-5 text-[13px]">
          <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
            <div className="bg-indigo-500" style={{ width: `${fixedShare}%` }} />
            <div className="bg-amber-400" style={{ width: `${variableShare}%` }} />
          </div>
          <div className="flex flex-wrap justify-between gap-3">
            <span className="text-slate-700">
              <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-indigo-500" />
              Fixed: <strong>{formatMoney(fixedCosts)}</strong> ({fixedShare}%)
            </span>
            <span className="text-slate-700">
              <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
              Variable: <strong>{formatMoney(variableCosts)}</strong> ({variableShare}%)
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {t("acct.fixedCostsExplain")}
          </p>
        </div>
      </ReportPanel>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <CostGroupList
          title={t("accounting.fixedCosts")}
          description={t("acct.fixedCostsDesc")}
          groups={fixedGroups}
          total={fixedCosts}
        />
        <CostGroupList
          title={t("accounting.variableCosts")}
          description={t("acct.variableCostsDesc")}
          groups={variableGroups}
          total={variableCosts}
        />
      </div>

      <BreakEvenPanel key={period} period={period} />
    </div>
  );
}
