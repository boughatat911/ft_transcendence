import type { ActivityTotal } from "@/types/accounting";
import ActivityCard from "@/components/accounting/cost/ActivityCard";

type ActivitiesTabProps = {
  activities: ActivityTotal[];
};

export default function ActivitiesTab({ activities }: ActivitiesTabProps) {
  return (
    <div className="space-y-4">
      {activities.length === 0 && (
        <p className="rounded-[14px] border border-slate-200 bg-white p-5 text-[13px] text-slate-500">
          No costs in this period.
        </p>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {activities.map((activity) => (
          <ActivityCard key={activity.id} activity={activity} />
        ))}
      </div>
      <p className="text-xs text-slate-400">
        Result by activity (revenue − cost) will appear here once the Sales data is connected.
      </p>
    </div>
  );
}
