"use client";

import RubberSegment from "@/components/ExternelTools/RubberSegmentComponent/RubberSegment";

export type TabItem =
  | string
  | {
      value: string;
      label: string;
      count?: number;
    };

export type FilterTabsProps = {
  tabs: readonly TabItem[] | TabItem[];
  activeTab: string;
  onChange: (tab: string) => void;
  className?: string;
  animated?: boolean;
};

export default function FilterTabs({
  tabs,
  activeTab,
  onChange,
  className = "",
  animated = true,
}: FilterTabsProps) {
  // Check if any tab has a count badge
  // Check if any tab has a count badge

  // If animated, reuse RubberSegment from Externaltools
  if (animated) {
    const items = tabs.map((tab) =>
      typeof tab === "string" ? tab : { value: tab.value, label: tab.label }
    );

    return (
      <div className={`inline-flex ${className}`}>
        <RubberSegment
          items={items}
          value={activeTab}
          onChange={onChange}
          trackColor="#F8FAFC"
          thumbColor="#A39EF3"
          textColor="#64748B"
          activeTextColor="#4F46E5"
          size="md"
          radius={9}
          inset={3}
          equalSlots={false}
          stretch={40}
          squash={3}
          speed={0.8}
          glide={50}
          draggable={false}
          className="border border-slate-200 shadow-sm"
        />
      </div>
    );
  }

  // Standard segmented tabs with badge counts and keyboard accessibility
  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-[9px] border border-slate-200 bg-slate-50 p-[3px] overflow-x-auto ${className}`}
      role="tablist"
    >
      {tabs.map((tab) => {
        const value = typeof tab === "string" ? tab : tab.value;
        const label = typeof tab === "string" ? tab : tab.label;
        const count = typeof tab === "object" ? tab.count : undefined;
        const isActive = activeTab.toLowerCase() === value.toLowerCase();

        return (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(value)}
            className={`rounded-[7px] px-3.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
              isActive
                ? "bg-white text-indigo-600 shadow-card"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            {label}
            {typeof count === "number" && (
              <span
                className={`ml-1.5 rounded-full px-1.5 py-0.2 text-[10.5px] ${
                  isActive
                    ? "bg-indigo-50 text-indigo-600"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
