"use client";

type ChoiceButtonProps = {
  label: string;
  value: string;
  isSelected: boolean;
  onSelect: (value: string) => void;
};

const selectedClass =
  "rounded-lg border border-indigo-500 bg-indigo-50 px-3 py-2 text-[13px] font-medium text-indigo-700";
const normalClass =
  "rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-50";

export default function ChoiceButton({ label, value, isSelected, onSelect }: ChoiceButtonProps) {
  function handleClick() {
    onSelect(value);
  }

  return (
    <button type="button" onClick={handleClick} className={isSelected ? selectedClass : normalClass}>
      {label}
    </button>
  );
}
