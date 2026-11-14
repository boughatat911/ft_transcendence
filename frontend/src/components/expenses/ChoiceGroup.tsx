import type { ChoiceOption } from "@/types/expense";
import ChoiceButton from "@/components/expenses/ChoiceButton";

type ChoiceGroupProps = {
  options: ChoiceOption[];
  selectedValue: string;
  onSelect: (value: string) => void;
};

export default function ChoiceGroup({ options, selectedValue, onSelect }: ChoiceGroupProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <ChoiceButton
          key={option.value}
          label={option.label}
          value={option.value}
          isSelected={option.value === selectedValue}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
