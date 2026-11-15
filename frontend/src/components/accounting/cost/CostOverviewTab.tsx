import type { ActivityTotal } from "@/types/accounting";
import { formatMoney } from "@/lib/format";
import StatCard from "@/components/accounting/StatCard";
import ActivityBars from "@/components/accounting/cost/ActivityBars";

type CostOverviewTabProps = {
  totalCost: number;
  directCost: number;
  indirectCost: number;
  excludedTotal: number;
  activities: ActivityTotal[];
};

export default function CostOverviewTab({
  totalCost,
  directCost,
  indirectCost,
  excludedTotal,
  activities,
}: CostOverviewTabProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total cost"
          value={formatMoney(totalCost)}
          hint="Everything your activities cost"
        />
        <StatCard
          title="Direct costs"
          value={formatMoney(directCost)}
          hint="Used by one activity only"
        />
        <StatCard
          title="Shared costs"
          value={formatMoney(indirectCost)}
          hint="Split between activities"
        />
        <StatCard
          title="Not counted"
          value={formatMoney(excludedTotal)}
          hint="Not a business cost (e.g. fines)"
        />
      </div>
      <ActivityBars activities={activities} />
    </div>
  );
}
