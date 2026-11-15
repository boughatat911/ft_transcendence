import type { SelectOption } from "@/types/accounting";
import TabButton from "@/components/accounting/TabButton";

type TabBarProps = {
  tabs: SelectOption[];
  activeTab: string;
  onSelect: (value: string) => void;
};

export default function TabBar({ tabs, activeTab, onSelect }: TabBarProps) {
  return (
    <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
      {tabs.map((tab) => (
        <TabButton
          key={tab.value}
          label={tab.label}
          value={tab.value}
          isActive={tab.value === activeTab}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
