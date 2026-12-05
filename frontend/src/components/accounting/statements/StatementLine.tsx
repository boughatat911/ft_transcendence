import { formatMoney } from "@/lib/format"; // local file

type StatementLineProps = {
  label: string;
  amount: number;
  isTotal: boolean;
};

// One row of a statement: a label on the left, an amount on the right. Totals are bold.
export default function StatementLine({ label, amount, isTotal }: StatementLineProps) {
  const rowClass = isTotal
    ? "flex justify-between gap-3 border-t border-slate-200 px-5 py-2.5 font-semibold text-slate-900"
    : "flex justify-between gap-3 px-5 py-2 text-slate-700";

  return (
    <div className={`${rowClass} text-[13px]`}>
      <span>{label}</span>
      <span className="whitespace-nowrap tabular-nums">{formatMoney(amount)}</span>
    </div>
  );
}
