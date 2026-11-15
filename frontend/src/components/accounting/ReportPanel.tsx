import type { ReactNode } from "react";

type ReportPanelProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export default function ReportPanel({ title, description, children }: ReportPanelProps) {
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="text-[14.5px] font-semibold text-slate-900">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      </div>
      {children}
    </div>
  );
}
