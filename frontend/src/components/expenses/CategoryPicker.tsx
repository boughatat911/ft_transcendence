import type { ExpenseCategory } from "@/types/expense";
import CategoryButton from "@/components/expenses/CategoryButton";
import AddOptionInput from "@/components/expenses/AddOptionInput";

type CategoryPickerProps = {
  categories: ExpenseCategory[];
  selectedId: string;
  onSelect: (category: ExpenseCategory) => void;
  onAdd: (name: string) => void;
};

export default function CategoryPicker({
  categories,
  selectedId,
  onSelect,
  onAdd,
}: CategoryPickerProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {categories.map((category) => (
          <CategoryButton
            key={category.id}
            category={category}
            isSelected={category.id === selectedId}
            onSelect={onSelect}
          />
        ))}
      </div>
      <AddOptionInput buttonLabel="+ Add a category" placeholder="e.g. Packaging" onAdd={onAdd} />
    </div>
  );
}
