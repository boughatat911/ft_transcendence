import type { ReactNode } from "react";

type FormSectionProps = {
  title: string;
  hint?: string;
  children: ReactNode;
};

export default function FormSection({ title, hint, children }: FormSectionProps) {
  return (
    <div className="space-y-2.5">
      <div>
        <p className="text-[13.5px] font-semibold text-slate-900">{title}</p>
        {hint && <p className="text-xs text-slate-500">{hint}</p>}
      </div>
      {children}
    </div>
  );
}
