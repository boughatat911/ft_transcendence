import type { LedgerAccount } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import ReportPanel from "@/components/accounting/ReportPanel";

type ChargesBreakdownProps = {
  accounts: LedgerAccount[];
};

export default function ChargesBreakdown({ accounts }: ChargesBreakdownProps) {
  const largest = accounts.length > 0 ? accounts[0].balance : 0;

  return (
    <ReportPanel title="Where your money went" description="Expenses by account for this period.">
      <div className="space-y-3 p-5">
        {accounts.length === 0 && (
          <p className="text-[13px] text-slate-500">No expenses in this period.</p>
        )}
        {accounts.map((account) => (
          <div key={account.accountCode} className="space-y-1">
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="text-slate-700">
                {account.accountName}
                <span className="ml-2 font-mono text-[11px] text-slate-400">{account.accountCode}</span>
              </span>
              <span className="font-semibold text-slate-900">{formatMoney(account.balance)}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-indigo-500"
                style={{ width: `${(account.balance / largest) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </ReportPanel>
  );
}
