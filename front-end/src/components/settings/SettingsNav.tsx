import {
  Building2,
  User,
  Users,
  Wallet,
  Bell,
  Globe,
  Lock,
  CreditCard,
} from "lucide-react";
import type { SectionId } from "./settings";

export const sections = [
  { id: "business", label: "Business Profile", icon: Building2 },
  { id: "account", label: "Account", icon: User },
  { id: "team", label: "Employees & Permissions", icon: Users },
  { id: "caisse", label: "Caisse Settings", icon: Wallet },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "language", label: "Language & Region", icon: Globe },
  { id: "security", label: "Security", icon: Lock },
  { id: "billing", label: "Billing", icon: CreditCard },
] satisfies { id: SectionId; label: string; icon: React.ElementType }[];

type SettingsNavProps = {
  active: SectionId;
  onSelect: (id: SectionId) => void;
};

export default function SettingsNav({ active, onSelect }: SettingsNavProps) {
  return (
    <nav
      aria-label="Settings sections"
      className="flex shrink-0 gap-1 overflow-x-auto rounded-[14px] border border-slate-200 bg-white p-2 shadow-card lg:w-[220px] lg:flex-col lg:overflow-visible"
    >
      {sections.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            className={`group relative flex w-full cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
              isActive
                ? "bg-indigo-50 font-semibold text-indigo-700"
                : "font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {isActive && (
              <span className="hidden lg:block absolute left-0 top-2 bottom-2 w-1 rounded-r-md bg-indigo-600" />
            )}
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors ${
                isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"
              }`}
              strokeWidth={1.8}
            />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
