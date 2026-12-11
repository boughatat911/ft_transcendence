"use client";

import StatisticCard from "./StatisticCard";
import type { SalesStat } from "./types";
import { useTranslation } from "@/i18n/TranslationContext";
import { translateStatFoot, translateStatTitle } from "@/i18n/display";

type Props = {
  stats: SalesStat[];
};

export default function SalesStats({ stats }: Props) {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <StatisticCard
          key={s.title}
          title={translateStatTitle(s.title, t)}
          value={s.value}
          currency={s.currency}
          foot={translateStatFoot(s.foot, t)}
          tone={s.tone}
          icon={s.icon}
          stats={s.stats}
          trendDirection={s.trendDirection}
        />
      ))}
    </div>
  );
}
