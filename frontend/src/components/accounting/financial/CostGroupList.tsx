import type { CostGroup } from "@/types/accounting";
import { formatNumber } from "@/lib/format";
import ReportPanel from "@/components/accounting/ReportPanel";
import { useTranslation } from "@/i18n/TranslationContext";

type CostGroupListProps = {
  title: string;
  description: string;
  groups: CostGroup[];
  total: number;
};

export default function CostGroupList({ title, description, groups, total }: CostGroupListProps) {
  const { t } = useTranslation();
  return (
    <ReportPanel title={title} description={description}>
      {groups.length === 0 && <p className="p-5 text-[13px] text-slate-500">{t("acct.noneInPeriod")}</p>}
      <ul className="divide-y divide-slate-100">
        {groups.map((group) => (
          <li key={group.accountCode} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[13px]">
            <span className="text-slate-700">
              <span className="mr-2 font-mono text-xs text-slate-400">{group.accountCode}</span>
              {group.accountName}
            </span>
            <span className="tabular-nums text-slate-900">{formatNumber(group.amount)}</span>
          </li>
        ))}
      </ul>
      {groups.length > 0 && (
        <div className="flex justify-between border-t-2 border-slate-200 bg-slate-50 px-5 py-2.5 text-[13px] font-semibold">
          <span>{t("common.total")}</span>
          <span className="tabular-nums">{formatNumber(total)}</span>
        </div>
      )}
    </ReportPanel>
  );
}
