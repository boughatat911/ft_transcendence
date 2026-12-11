import { useTranslation } from "@/i18n/TranslationContext";
import type { StockCount } from "@/types/accounting"; // local file
import { formatMoney } from "@/lib/format"; // local file

type StockCountListProps = {
  stockCounts: StockCount[];
};

function isYearEnd(date: string): boolean {
  return date.slice(5) === "12-31";
}

export default function StockCountList({ stockCounts }: StockCountListProps) {
  const { t } = useTranslation();
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-[15px] font-semibold text-slate-900">{t("acct.yourStockCounts")}</h2>
        <p className="text-[13px] text-slate-600">
          {t("acct.noCountMeansZero")}
        </p>
      </div>

      {stockCounts.length === 0 && (
        <p className="px-5 py-4 text-[13px] text-slate-500">{t("acct.noStockCountYet")}</p>
      )}

      <ul className="divide-y divide-slate-100">
        {stockCounts.map((count) => (
          <li key={count.id} className="flex items-center justify-between gap-3 px-5 py-3">
            <div>
              <p className="text-[13.5px] font-medium text-slate-900">{count.countDate}</p>
              {isYearEnd(count.countDate) ? (
                <span className="text-xs font-medium text-emerald-700">{t("acct.yearEndCountOfficial")}</span>
              ) : (
                <span className="text-xs text-slate-500">{t("acct.provisionalCount")}</span>
              )}
            </div>
            <p className="text-[13.5px] font-semibold tabular-nums text-slate-900">
              {formatMoney(count.stockValue)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
