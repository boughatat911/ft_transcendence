import Link from "next/link";
import { Users } from "lucide-react";
import SettingsCard from "./SettingsCard";
import { useTranslation } from "@/i18n/TranslationContext";

export default function TeamSettings() {
  const { t } = useTranslation();
  return (
    <div>
      <Link href="/employees" className="group block">
        <SettingsCard
          title={t("settings.employeesPermissions")}
          subtitle={t("misc.manageStaffSubtitle")}
          padded={false}
        >
          <p className="flex flex-col items-center gap-3 p-12 text-sm text-slate-500 transition-colors group-hover:text-indigo-600">
            <Users
              aria-hidden="true"
              strokeWidth={1.8}
              className="h-10 w-10 animate-[float_2s_ease-in-out_infinite] motion-reduce:animate-none"
            />
            {t("misc.teamSettingsBody")}
          </p>
        </SettingsCard>
      </Link>
    </div>
  );
}
