import StatisticCard from "./StatisticCard";
import type { SalesStat } from "./types";

type Props = {
  stats: SalesStat[];
};

export default function SalesStats({ stats }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <StatisticCard
          key={s.title}
          title={s.title}
          value={s.value}
          currency={s.currency}
          foot={s.foot}
          tone={s.tone}
          icon={s.icon}
          stats={s.stats}
          trendDirection={s.trendDirection}
        />
      ))}
    </div>
  );
}
