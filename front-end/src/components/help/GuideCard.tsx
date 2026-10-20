import type { ReactNode } from "react";

type Tone = "indigo" | "emerald" | "violet";

const tones: Record<Tone, string> = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  violet: "bg-violet-50 text-violet-600",
};

type GuideCardProps = {
  title: string;
  text: string;
  tone: Tone;
  icon: ReactNode;
};

export default function GuideCard({ title, text, tone, icon }: GuideCardProps) {
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
      <div className="p-[18px]">
        <span className={`mb-3 flex h-9 w-9 items-center justify-center rounded-[10px] ${tones[tone]}`}>
          {icon}
        </span>
        <h3 className="mb-1.5 text-[14.5px] font-semibold">{title}</h3>
        <p className="mb-3.5 text-[13px] leading-relaxed text-slate-500">{text}</p>
        <button className="text-[12.5px] font-semibold text-indigo-600 hover:underline cursor-pointer">
          Open guide
        </button>
      </div>
    </div>
  );
}