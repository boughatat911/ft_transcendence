import type { ExpenseCategory } from "@/types/expense";
import CategoryButton from "@/components/expenses/CategoryButton";
import AddCategoryInput from "@/components/expenses/AddCategoryInput";
import { useTranslation } from "@/i18n/TranslationContext";

type CategoryPickerProps = {
  categories: ExpenseCategory[];
  selectedId: string;
  onSelect: (category: ExpenseCategory) => void;
  onAdd: (name: string, accountCode: string, vatRate: number, behavior: string) => void;
};

export default function CategoryPicker({
  categories,
  selectedId,
  onSelect,
  onAdd,
}: CategoryPickerProps) {
  const { t } = useTranslation();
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
      <AddCategoryInput onAdd={onAdd} />
    </div>
  );
}
