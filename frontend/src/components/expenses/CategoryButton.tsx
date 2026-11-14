"use client";

import type { ExpenseCategory } from "@/types/expense";

type CategoryButtonProps = {
  category: ExpenseCategory;
  isSelected: boolean;
  onSelect: (category: ExpenseCategory) => void;
};

const selectedClass =
  "flex items-center gap-2 rounded-lg border border-indigo-500 bg-indigo-50 px-3 py-2.5 " +
  "text-left text-[13px] font-medium text-indigo-700";
const normalClass =
  "flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 " +
  "text-left text-[13px] text-slate-700 hover:bg-slate-50";

export default function CategoryButton({ category, isSelected, onSelect }: CategoryButtonProps) {
  function handleClick() {
    onSelect(category);
  }

  return (
    <button type="button" onClick={handleClick} className={isSelected ? selectedClass : normalClass}>
      <span className="text-base">{category.icon}</span>
      {category.name}
    </button>
  );
}
