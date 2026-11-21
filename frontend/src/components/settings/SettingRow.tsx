import type { ReactNode } from "react";

type SettingRowProps = {
  title: string;
  description: string;
  children: ReactNode; // the control: a Switch or a select
};

export default function SettingRow({ title, description, children }: SettingRowProps) {
  return (
    <div className="flex items-center gap-4 border-b border-slate-100 px-[18px] py-[15px] last:border-b-0">
      <div>
        <div className="text-[13.5px] font-semibold">{title}</div>
        <div className="mt-0.5 text-[12.5px] text-slate-500">{description}</div>
      </div>
      <div className="ml-auto shrink-0">{children}</div>
    </div>
  );
}