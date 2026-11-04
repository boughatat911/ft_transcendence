import type { ReactNode } from "react";

type SettingsCardProps = {
  title: string;
  subtitle?: string;
  padded?: boolean; // false for cards that contain SettingRow lines
  children: ReactNode;
};

export default function SettingsCard({ title, subtitle, padded = true, children }: SettingsCardProps) {
  return (
    <section className="mb-4 rounded-[14px] border border-slate-200 bg-white shadow-card">
      <div className="border-b border-slate-100 px-[18px] py-4">
        <h3 className="text-[14.5px] font-semibold">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className={padded ? "p-[18px]" : ""}>{children}</div>
    </section>
  );
}