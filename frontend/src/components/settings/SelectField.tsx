import { useId } from "react";

export type Option = { value: string; label: string };

type SelectFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  inline?: boolean; // true = small select with a hidden label (used inside SettingRow)
};

export default function SelectField({ label, value, onChange, options, inline = false }: SelectFieldProps) {
  const id = useId();

  return (
    <div>
      <label
        htmlFor={id}
        className={inline ? "sr-only" : "mb-1.5 block text-xs font-semibold text-slate-700"}
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`cursor-pointer rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50 ${
          inline ? "h-9 text-[13px] font-medium text-slate-700 shadow-card" : "h-[38px] w-full text-[13.5px]"
        }`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}