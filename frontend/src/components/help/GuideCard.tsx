import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export type Tone = "indigo" | "emerald" | "violet";

const tones: Record<Tone, { bg: string; text: string }> = {
  indigo: { bg: "bg-indigo-50", text: "text-indigo-600" },
  emerald: { bg: "bg-emerald-50", text: "text-emerald-700" },
  violet: { bg: "bg-violet-50", text: "text-violet-600" },
};

export type GuideCardProps = {
  title: string;
  text: string;
  tone: Tone;
  icon: ReactNode;
  onOpen?: () => void;
  className?: string;
};

export default function GuideCard({
  title,
  text,
  tone,
  icon,
  onOpen,
  className = "",
}: GuideCardProps) {
  const toneStyle = tones[tone] || tones.indigo;

  return (
    <div
      onClick={onOpen}
      className={`group rounded-[14px] border border-slate-200 bg-white p-[18px] shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${className}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-[10px] shrink-0 transition-transform group-hover:scale-105 ${toneStyle.bg} ${toneStyle.text}`}
        >
          {icon}
        </span>
        <span className="text-slate-400 group-hover:text-indigo-600 transition-colors">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <h3 className="mb-1.5 text-[14.5px] font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
        {title}
      </h3>

      <p className="mb-3.5 text-[13px] leading-relaxed text-slate-500">
        {text}
      </p>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpen?.();
        }}
        className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
      >
        Open guide
      </button>
    </div>
  );
}
