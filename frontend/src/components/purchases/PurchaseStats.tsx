import StatisticCard from "@/components/sales/StatisticCard";
import type { PurchaseStat } from "./types";

type Props = {
  stats: PurchaseStat[];
};

export default function PurchaseStats({ stats }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <StatisticCard
          key={s.title}
          title={s.title}
          value={s.value}
          currency={s.currency}
          tone={s.tone}
          icon={s.icon}
          foot={s.foot}
        />
      ))}
    </div>
  );
}
