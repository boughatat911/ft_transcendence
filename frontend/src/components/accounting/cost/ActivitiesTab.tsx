import type { ActivityTotal } from "@/types/accounting";
import { useTranslation } from "@/i18n/TranslationContext";
import ActivityCard from "@/components/accounting/cost/ActivityCard";

type ActivitiesTabProps = {
  activities: ActivityTotal[];
};

export default function ActivitiesTab({ activities }: ActivitiesTabProps) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      {activities.length === 0 && (
        <p className="rounded-[14px] border border-slate-200 bg-white p-5 text-[13px] text-slate-500">
          {t("acct.noCostsInPeriod")}
        </p>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {activities.map((activity) => (
          <ActivityCard key={activity.id} activity={activity} />
        ))}
      </div>
      <p className="text-xs text-slate-400">
        {t("acct.resultByActivity")}
      </p>
    </div>
  );
}
