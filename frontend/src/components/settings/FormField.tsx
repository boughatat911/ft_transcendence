import { useId } from "react";

type FormFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  error?: string;
};

export default function FormField({
  label, value, onChange, placeholder, type = "text", error,
}: FormFieldProps) {
  const id = useId(); // unique id so the label is linked to the input

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={`h-[38px] w-full rounded-lg border bg-white px-3 text-[13.5px] outline-none focus:ring-[3px] ${
          error
            ? "border-red-500 focus:ring-red-50"
            : "border-slate-200 focus:border-indigo-600 focus:ring-indigo-50"
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}