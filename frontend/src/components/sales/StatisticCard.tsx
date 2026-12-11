import type { ReactNode } from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export type Tone = "indigo" | "emerald" | "green" | "violet" | "amber" | "red" | "sky";

const tones: Record<Tone, { bg: string; text: string }> = {
  indigo: { bg: "bg-indigo-50", text: "text-indigo-600" },
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700" },
  green: { bg: "bg-emerald-50", text: "text-emerald-700" },
  violet: { bg: "bg-violet-50", text: "text-violet-600" },
  amber: { bg: "bg-amber-50", text: "text-amber-700" },
  red: { bg: "bg-red-50", text: "text-red-600" },
  sky: { bg: "bg-sky-50", text: "text-sky-600" },
};

export type StatisticCardProps = {
  title: string;
  foot?: string;
  tone?: Tone;
  icon: ReactNode;
  value?: number | string;
  currency?: string;
  stats?: string;
  trendDirection?: "up" | "down" | "flat";
  className?: string;
  action?: ReactNode;
  locale?: string;
};

export default function StatisticCard({
  title,
  foot,
  tone = "indigo",
  icon,
  value,
  currency,
  stats,
  trendDirection,
  className = "",
  action,
  locale = "en-US",
}: StatisticCardProps) {
  const trendText = stats;
  const displayValue = value;
  const displayCurrency = currency;
  const displayFoot = foot;

  const resolvedDirection: "up" | "down" | "flat" =
    trendDirection ??
    (trendText?.startsWith("+") || (trendText && !trendText.startsWith("-"))
      ? "up"
      : trendText?.startsWith("-")
      ? "down"
      : "flat");

  const formattedValue =
    typeof displayValue === "number"
      ? displayValue.toLocaleString(locale)
      : displayValue;

  const toneStyle = tones[tone];

  return (
    <div
      className={`min-w-0 rounded-[14px] border border-slate-200 bg-white p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-[9px] shrink-0 ${toneStyle.bg} ${toneStyle.text}`}
        >
          {icon}
        </span>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {action}
          {trendText && (
            <span
              className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${
                resolvedDirection === "up"
                  ? "bg-emerald-50 text-emerald-700"
                  : resolvedDirection === "down"
                  ? "bg-red-50 text-red-600"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {resolvedDirection === "up" && (
                <ArrowUpRight className="h-3 w-3 stroke-[2.4]" />
              )}
              {resolvedDirection === "down" && (
                <ArrowDownRight className="h-3 w-3 stroke-[2.4]" />
              )}
              {trendText}
            </span>
          )}
        </div>
      </div>

      <div className="mb-1 text-xs font-medium text-slate-500">{title}</div>

      <div className="flex flex-wrap items-baseline gap-y-1 break-all text-[21px] font-bold tracking-tight text-slate-900 tabular-nums leading-tight">
        {formattedValue}
        {displayCurrency && (
          <span className="ml-1 text-[12.5px] font-semibold text-slate-500">
            {displayCurrency}
          </span>
        )}
      </div>

      {displayFoot && (
        <div className="mt-2 text-[11.5px] text-slate-500 flex items-center gap-1.5">
          {displayFoot}
        </div>
      )}
    </div>
  );
}
