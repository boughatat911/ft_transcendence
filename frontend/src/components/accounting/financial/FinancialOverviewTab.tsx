import type { Debt } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import StatCard from "@/components/accounting/StatCard";
import ReportPanel from "@/components/accounting/ReportPanel";
import DebtList from "@/components/accounting/financial/DebtList";

type FinancialOverviewTabProps = {
  overdueTotal: number;
  dueSoonTotal: number;
  paidOut: number;
  fixedCosts: number;
  upcomingDebts: Debt[];
};

export default function FinancialOverviewTab({
  overdueTotal,
  dueSoonTotal,
  paidOut,
  fixedCosts,
  upcomingDebts,
}: FinancialOverviewTabProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Late payments"
          value={formatMoney(overdueTotal)}
          hint="Due date already passed (today)"
        />
        <StatCard
          title="To pay in the next 30 days"
          value={formatMoney(dueSoonTotal)}
          hint="Unpaid bills coming due"
        />
        <StatCard
          title="Money out this period"
          value={formatMoney(paidOut)}
          hint="Payments made, VAT included"
        />
        <StatCard
          title="Fixed costs this period"
          value={formatMoney(fixedCosts)}
          hint="Costs you pay even without sales"
        />
      </div>

      <ReportPanel title="Next payments" description="Your unpaid bills, the most urgent first.">
        <DebtList debts={upcomingDebts} emptyText="Nothing to pay: all your bills are paid." />
      </ReportPanel>
    </div>
  );
}
