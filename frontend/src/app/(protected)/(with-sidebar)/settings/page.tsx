"use client";

import { useState } from "react";
import PageHead from "@/components/ui/PageHead";
import SettingsNav from "@/components/settings/SettingsNav";
import SettingsFetcher from "@/components/settings/SettingsFetcher";
import BusinessProfileForm from "@/components/settings/BusinessProfileForm";
import LanguageRegionForm from "@/components/settings/LanguageRegionForm";
import NotificationSettings from "@/components/settings/NotificationSettings";
import AccountSettings from "@/components/settings/AccountSettings";
import TeamSettings from "@/components/settings/TeamSettings";
import SecuritySettings from "@/components/settings/SecuritySettings";
import {
  validateSettings,
  type SectionId,
  type SettingsData,
  type SettingsErrors,
} from "@/components/settings/settings";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import { useToast } from "@/components/ui/ToastProvider";
import { updateSettings as updateSettingsApi } from "@/lib/api/settings";
import {
  SettingsProvider,
  useSettings,
} from "@/components/settings/SettingsContext";

export default function SettingsPage() {
  return (
    <SettingsProvider>
      <SettingsPageInner />
    </SettingsProvider>
  );
}

function SettingsPageInner() {
  const { settings, isSettingsLoaded, updateSettings } = useSettings();
  const { toast } = useToast();

  const [active, setActive] = useState<SectionId>("business");
  const [errors, setErrors] = useState<SettingsErrors>({});

  const update = (changes: Partial<SettingsData>) => {
    updateSettings(changes);
  };

  const handleSaveOther = async () => {
    const validationErrors = validateSettings(settings);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const businessError = validationErrors.businessName || validationErrors.phone;
      if (businessError) setActive("business");
      return;
    }

    try {
      await updateSettingsApi({
        businessName: settings.businessName,
        businessType: settings.businessType,
        phone: settings.phone,
        city: settings.city,
        address: settings.address,
        language: settings.language,
        notifyLowStock: settings.notifyLowStock,
        notifyDailyCaisse: settings.notifyDailyCaisse,
        notifyRefunds: settings.notifyRefunds,
        notifyWeeklyDigest: settings.notifyWeeklyDigest,
      });

      toast("Changes saved successfully", "success");
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast("Failed to save settings. Please try again.", "error");
    }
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
          <PageHead
            title="Settings"
            subtitle="Manage your business profile, team, and preferences."
          >
            <div className="flex items-center gap-2">
              {active !== "business" && active !== "account" && active !== "team" && active !== "security" && (
                <button
                  type="button"
                  onClick={handleSaveOther}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 transition-colors"
                >
                  Save changes
                </button>
              )}
            </div>
          </PageHead>

          <div className="flex flex-col gap-[18px] lg:flex-row lg:items-start">
            <SettingsNav active={active} onSelect={setActive} />

            <div className="min-w-0 flex-1">
              {active === "business" && (
                <BusinessProfileForm data={settings} errors={errors} onChange={update} />
              )}

              {active === "language" && (
                <LanguageRegionForm data={settings} onChange={update} />
              )}

              {active === "notifications" && (
                <NotificationSettings data={settings} onChange={update} />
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