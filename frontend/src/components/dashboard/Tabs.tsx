import { FilterTabsProps } from "../sales/FilterTabs";

export default function Tabs({
    tabs,
    activeTab,
    onChange,
    className = "",
}: FilterTabsProps) {
    return (
        <div
            className={`flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm items-center justify-center ${className}`}
        >
            {tabs.map((tab) => {
                const value = typeof tab === "string" ? tab : tab.value;
                const label = typeof tab === "string" ? tab : tab.label;
                const isActive = activeTab === value;

                return (
                    <button
                        key={value}
                        type="button"
                        onClick={() => onChange(value)}
                        className={`
              rounded-md px-2 py-2 text-sm font-medium
              transition-all duration-200 ease-in-out
              ${isActive
                                ? "bg-indigo-600 text-white shadow-sm"
                                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            }
            `}
                    >
                        {label}
                    </button>
                );
            })}
        </div>
    );
}