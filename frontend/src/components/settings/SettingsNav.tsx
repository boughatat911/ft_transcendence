"use client";

import {
  Building2,
  User,
  Users,
  Globe,
  Lock,
} from "lucide-react";
import type { SectionId } from "./settings";
import { useTranslation } from "@/i18n/TranslationContext";

const sectionDefs = [
  { id: "account", labelKey: "settings.account", icon: User },
  { id: "business", labelKey: "settings.businessProfile", icon: Building2 },
  { id: "team", labelKey: "settings.employeesPermissions", icon: Users },
  { id: "language", labelKey: "settings.languageRegion", icon: Globe },
  { id: "security", labelKey: "settings.security", icon: Lock },
] satisfies { id: SectionId; labelKey: string; icon: React.ElementType }[];

type SettingsNavProps = {
  active: SectionId;
  onSelect: (id: SectionId) => void;
};

export default function SettingsNav({ active, onSelect }: SettingsNavProps) {
  const { t } = useTranslation();

  return (
    <nav
      aria-label={t("misc.settingsSections")}
      className="flex shrink-0 gap-1 overflow-x-auto rounded-[14px] border border-slate-200 bg-white p-2 shadow-card lg:w-[220px] lg:flex-col lg:overflow-visible"
    >
      {sectionDefs.map(({ id, labelKey, icon: Icon }) => {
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
            {t(labelKey)}
          </button>
        );
      })}
    </nav>
  );
}
