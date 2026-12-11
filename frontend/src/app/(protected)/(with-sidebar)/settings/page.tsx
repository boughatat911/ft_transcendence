"use client";

import { useState } from "react";
import PageHead from "@/components/ui/PageHead";
import SettingsNav from "@/components/settings/SettingsNav";
import SettingsFetcher from "@/components/settings/SettingsFetcher";
import BusinessProfileForm from "@/components/settings/BusinessProfileForm";
import LanguageRegionForm from "@/components/settings/LanguageRegionForm";
import AccountSettings from "@/components/settings/AccountSettings";
import TeamSettings from "@/components/settings/TeamSettings";
import SecuritySettings from "@/components/settings/SecuritySettings";
import {
  type SectionId,
  type SettingsData,
} from "@/components/settings/settings";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import {
  SettingsProvider,
  useSettings,
} from "@/components/settings/SettingsContext";
import AccessDenied from "@/components/shared/AccessDenied";
import { useTranslation } from "@/i18n/TranslationContext";

export default function SettingsPage() {
  return (
    <SettingsProvider>
      <SettingsPageInner />
    </SettingsProvider>
  );
}

function SettingsPageInner() {
  const { settings, isSettingsLoaded, updateSettings } = useSettings();
  const { t } = useTranslation();

  const [active, setActive] = useState<SectionId>("account");

  const update = (changes: Partial<SettingsData>) => {
    updateSettings(changes);
  };

  return (
    <div className="space-y-4">
      <SettingsFetcher />
      {!isSettingsLoaded && (
        <div className="flex min-h-[200px] items-center justify-center">
          <BouncingDots className="w-16 text-indigo-600" />
        </div>
      )}
      {isSettingsLoaded && (
        <>
          <PageHead title={t("settings.title")} />

          <div className="flex flex-col gap-[18px] lg:flex-row lg:items-start">
            <SettingsNav active={active} onSelect={setActive} />

            <div className="min-w-0 flex-1">
              {active === "business" && settings.account.role !== "admin" ? (
                <AccessDenied message={t("settings.noPermissionBusinessProfile")} />
              ) : active === "business" && (
                <BusinessProfileForm data={settings} onChange={update} />
              )}

              {active === "language" && (
                <LanguageRegionForm data={settings} onChange={update} />
              )}

              {active === "account" && <AccountSettings />}

              {active === "team" && <TeamSettings />}

              {active === "security" && <SecuritySettings />}
            </div>
          </div>
        </>
      )}
    </div>
  );
}