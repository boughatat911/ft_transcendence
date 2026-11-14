import type { Debt, SupplierDebt } from "@/types/accounting";
import { sumDebts } from "@/lib/financialManagement";
import { formatMoney, formatNumber } from "@/lib/format";
import StatCard from "@/components/accounting/StatCard";
import ReportPanel from "@/components/accounting/ReportPanel";
import DebtList from "@/components/accounting/financial/DebtList";

type DebtsTabProps = {
  debts: Debt[];
  supplierDebts: SupplierDebt[];
};

export default function DebtsTab({ debts, supplierDebts }: DebtsTabProps) {
  const overdue = debts.filter((debt) => debt.status === "overdue");
  const week = debts.filter((debt) => debt.status === "week");
  const month = debts.filter((debt) => debt.status === "month");
  const later = debts.filter((debt) => debt.status === "later");

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Late" value={formatMoney(sumDebts(overdue))} hint={`${overdue.length} bill(s)`} />
        <StatCard title="Within 7 days" value={formatMoney(sumDebts(week))} hint={`${week.length} bill(s)`} />
        <StatCard title="Within 30 days" value={formatMoney(sumDebts(month))} hint={`${month.length} bill(s)`} />
        <StatCard title="Later" value={formatMoney(sumDebts(later))} hint={`${later.length} bill(s)`} />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        <ReportPanel
          title="Unpaid bills"
          description={`Total owed today: ${formatMoney(sumDebts(debts))}. The most urgent first.`}
        >
          <DebtList debts={debts} emptyText="Nothing to pay: all your bills are paid." />
        </ReportPanel>

        <ReportPanel title="By supplier" description="Who you owe the most (amounts in MAD).">
          {supplierDebts.length === 0 && (
            <p className="p-5 text-[13px] text-slate-500">You owe nothing.</p>
          )}
          <ul className="divide-y divide-slate-100">
            {supplierDebts.map((item) => (
              <li key={item.supplier} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[13px]">
                <span className="text-slate-700">
                  {item.supplier}
                  <span className="ml-2 text-xs text-slate-400">{item.count} bill(s)</span>
                </span>
                <span className="font-semibold tabular-nums text-slate-900">{formatNumber(item.total)}</span>
              </li>
            ))}
          </ul>
        </ReportPanel>
      </div>
    </div>
  );
}
