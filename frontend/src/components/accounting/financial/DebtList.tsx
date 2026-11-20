import type { Debt } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import DebtStatusBadge from "@/components/accounting/financial/DebtStatusBadge";

type DebtListProps = {
  debts: Debt[];
  emptyText: string;
};

export default function DebtList({ debts, emptyText }: DebtListProps) {
  return (
    <>
      {debts.length === 0 && <p className="p-5 text-[13px] text-slate-500">{emptyText}</p>}
      <ul className="divide-y divide-slate-100">
        {debts.map((debt) => (
          <li key={debt.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[13px]">
            <div>
              <p className="font-medium text-slate-900">{debt.supplier}</p>
              <p className="text-xs text-slate-500">
                {debt.label} · pay before {debt.dueDate}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="font-semibold tabular-nums text-slate-900">{formatMoney(debt.amount)}</span>
              <DebtStatusBadge debt={debt} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
