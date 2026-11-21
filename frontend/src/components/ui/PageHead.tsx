import type { ReactNode } from "react";

type PageHeadProps = {
  title: string;
  subtitle?: string;
  children?: ReactNode; // buttons on the right
};

export default function PageHead({ title, subtitle, children }: PageHeadProps) {
  return (
    <div className="mb-[22px] flex flex-wrap items-start gap-4">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-[3px] text-[13.5px] text-slate-500">{subtitle}</p>}
      </div>
      {children && <div className="ml-auto flex flex-wrap gap-[9px]">{children}</div>}
    </div>
  );
}