"use client";

type TabButtonProps = {
  label: string;
  value: string;
  isActive: boolean;
  onSelect: (value: string) => void;
};

const activeClass = "rounded-md bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-900 shadow-sm";
const normalClass = "rounded-md px-3 py-1.5 text-[13px] text-slate-600 hover:text-slate-900";

export default function TabButton({ label, value, isActive, onSelect }: TabButtonProps) {
  function handleClick() {
    onSelect(value);
  }

  return (
    <button type="button" onClick={handleClick} className={isActive ? activeClass : normalClass}>
      {label}
    </button>
  );
}
