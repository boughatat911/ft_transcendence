"use client";

import { useState } from "react";
import PageHead from "@/components/ui/PageHead";
import SettingsNav, { sections } from "@/components/settings/SettingsNav";
import SettingsCard from "@/components/settings/SettingsCard";
import BusinessProfileForm from "@/components/settings/BusinessProfileForm";
import LanguageRegionForm from "@/components/settings/LanguageRegionForm";
import NotificationSettings from "@/components/settings/NotificationSettings";
import {
  defaultSettings,
  validateSettings,
  type SectionId,
  type SettingsData,
  type SettingsErrors,
} from "@/components/settings/settings";

export default function SettingsPage() {
  const [active, setActive] = useState<SectionId>("business");
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [saved, setSaved] = useState(false);

  // merge the changed fields into the current settings
  const update = (changes: Partial<SettingsData>) => {
    setSettings((prev) => ({ ...prev, ...changes }));
    setSaved(false);
  };

  const handleSave = () => {
    const found = validateSettings(settings);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setActive("business"); // section that has errors
      return;
    }

    console.log("Saving settings:", settings); // TODO: PUT /api/settings
    setSaved(true);
  };

  const activeLabel = sections.find((s) => s.id === active)?.label ?? "";

  return (
    <div>
      <PageHead
        title="Settings"
        subtitle="Manage your business profile, team, and preferences."
      >
        {saved && (
          <span className="self-center text-[13px] font-medium text-emerald-600">Saved ✓</span>
        )}
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700"
        >
          Save changes
        </button>
      </PageHead>

      <div className="flex flex-col gap-[18px] lg:flex-row lg:items-start">
        <SettingsNav active={active} onSelect={setActive} />

        <div className="min-w-0 flex-1">
          {active === "business" && (
            <BusinessProfileForm data={settings} errors={errors} onChange={update} />
          )}
          {active === "language" && <LanguageRegionForm data={settings} onChange={update} />}
          {active === "notifications" && <NotificationSettings data={settings} onChange={update} />}

          {/* sections not built yet */}
          {!["business", "language", "notifications"].includes(active) && (
            <SettingsCard title={activeLabel} subtitle="This section is coming soon.">
              <p className="text-[13px] text-slate-500">
                Nothing to configure here yet.
              </p>
            </SettingsCard>
          )}
        </div>
      </div>
    </div>
  );
}