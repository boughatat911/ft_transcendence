import type { ReactNode } from "react";

type Tone = "indigo" | "emerald" | "violet" | "red";

const tones: Record<Tone, string> = {
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  violet: "bg-violet-50 text-violet-600",
  red: "bg-red-50 text-red-600",
};

type StatisticCardProps = {
  title: string;
  text: string; 
  tone: Tone; // colors of icons
  icon: ReactNode; // icons
  number: number; // should count
  cion?: string; // get it from selection of Currency
  stats?: string; // should count [if augmentation green else red]
};

export default function StatisticCard({ title, text, tone, icon, number, cion, stats }: StatisticCardProps) {
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card hover:shadow-md">
      <div className="p-[18px]">
          
        <div className="flex justify-between">
          <span className={`mb-3 flex h-9 w-9 items-center justify-center rounded-[10px] ${tones[tone]}`}>
            {icon}
          </span>
          {stats && <span className={`mb-3 flex h-5 w-9 items-center rounded-[10px] bg-emerald-50 text-emerald-600`}>
            {stats}
          </span>}
        </div>
        <h3 className="mb-3.5 text-[13px] leading-relaxed text-slate-500">{title}</h3>
        <h1 className="mb-1.5 text-[20px] font-semibold">{number}<span className="mb-3.5 text-[13px] leading-relaxed text-slate-500 p-1">{cion}</span></h1>
        <p className="mb-3.5 text-[13px] leading-relaxed text-slate-500">{text}</p>
      </div>
    </div>
  );
}