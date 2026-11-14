import type { LedgerAccount } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import StatCard from "@/components/accounting/StatCard";
import ChargesBreakdown from "@/components/accounting/general/ChargesBreakdown";

type OverviewTabProps = {
  chargesTotal: number;
  recoverableVat: number;
  amountOwed: number;
  equipmentValue: number;
  chargeAccounts: LedgerAccount[];
};

export default function OverviewTab({
  chargesTotal,
  recoverableVat,
  amountOwed,
  equipmentValue,
  chargeAccounts,
}: OverviewTabProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Spent this period"
          value={formatMoney(chargesTotal)}
          hint="All your expenses (class 6)"
        />
        <StatCard
          title="VAT you can recover"
          value={formatMoney(recoverableVat)}
          hint="To deduct in your VAT declaration"
        />
        <StatCard
          title="You still owe"
          value={formatMoney(amountOwed)}
          hint="Suppliers and staff, at the end of the period"
        />
        <StatCard
          title="Equipment value"
          value={formatMoney(equipmentValue)}
          hint="Purchase price minus depreciation"
        />
      </div>
      <ChargesBreakdown accounts={chargeAccounts} />
    </div>
  );
}
