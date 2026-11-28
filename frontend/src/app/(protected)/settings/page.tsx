"use client";

import { useState, useEffect } from "react";
import PageHead from "@/components/ui/PageHead";
import SettingsNav from "@/components/settings/SettingsNav";
import BusinessProfileForm from "@/components/settings/BusinessProfileForm";
import LanguageRegionForm from "@/components/settings/LanguageRegionForm";
import NotificationSettings from "@/components/settings/NotificationSettings";
import AccountSettings from "@/components/settings/AccountSettings";
import TeamSettings from "@/components/settings/TeamSettings";
import SecuritySettings from "@/components/settings/SecuritySettings";
import BillingSettings from "@/components/settings/BillingSettings";
import {
  defaultSettings,
  validateSettings,
  type SectionId,
  type SettingsData,
  type SettingsErrors,
} from "@/components/settings/settings";
import { Check, RotateCcw } from "lucide-react";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import { getApiBase, authFetch } from "@/utils/api";

export default function SettingsPage() {
  const [active, setActive] = useState<SectionId>("business");
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [toast, setToast] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);

  const [isSettingsLoaded, setIsSettingsLoaded] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const apiBase = getApiBase();
        const res = await authFetch(`${apiBase}/settings`);
        if (res.ok) {
          const data = await res.json();
          setSettings({
            businessName: data.businessName || defaultSettings.businessName,
            businessType: data.businessType || defaultSettings.businessType,
            phone: data.phone || defaultSettings.phone,
            city: data.city || "",
            address: data.address || defaultSettings.address,
            currency: data.currency || defaultSettings.currency,
            language: data.language || defaultSettings.language,
            rtl: data.rtl ?? defaultSettings.rtl,
            dateFormat: data.date_format || defaultSettings.dateFormat,
            notifyLowStock: data.notifyLowStock ?? defaultSettings.notifyLowStock,
            notifyDailyCaisse: data.notifyDailyCaisse ?? defaultSettings.notifyDailyCaisse,
            notifyRefunds: data.notifyRefunds ?? defaultSettings.notifyRefunds,
            notifyWeeklyDigest: data.notifyWeeklyDigest ?? defaultSettings.notifyWeeklyDigest,
          });
        }
      } catch (error) {
        console.warn("Could not load settings from backend:", error);
      } finally {
        setIsSettingsLoaded(true);
      }
    };

    loadSettings();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const update = (changes: Partial<SettingsData>) => {
    setSettings((prev) => ({ ...prev, ...changes }));
    setIsDirty(true);
  };

  const handleReset = () => {
    setSettings(defaultSettings);
    setErrors({});
    setIsDirty(false);
    try {
      localStorage.removeItem("sellerflow_settings");
    } catch (error) {
      console.error("Failed to reset settings:", error);
    }
  };

  const handleSave = async () => {
    const validationErrors = validateSettings(settings);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setActive("business");
      return;
    }

    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: settings.businessName,
          businessType: settings.businessType,
          phone: settings.phone,
          city: settings.city,
          address: settings.address,
          currency: settings.currency,
          language: settings.language,
          rtl: settings.rtl,
          dateFormat: settings.dateFormat,
          notifyLowStock: settings.notifyLowStock,
          notifyDailyCaisse: settings.notifyDailyCaisse,
          notifyRefunds: settings.notifyRefunds,
          notifyWeeklyDigest: settings.notifyWeeklyDigest,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setToast("Changes saved successfully");
        setIsDirty(false);
      } else {
        const errData = await res.json().catch(() => ({}));
        setToast(errData.message || "Failed to save settings");
      }
    } catch (error) {
      console.error("Failed to save settings:", error);
      setToast("Failed to save settings. Please try again.");
    }
  };

  if (!isSettingsLoaded) {
    return (
      <div className="flex min-h-[200px] items-center justify-center">
        <BouncingDots className="w-16 text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHead
        title="Settings"
        subtitle="Manage your business profile, team, and preferences."
      >
        <div className="flex items-center gap-2">
          {toast && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 animate-in fade-in">
              <Check className="h-3.5 w-3.5" />
              {toast}
            </span>
          )}

          {isDirty && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-semibold text-slate-700 shadow-card hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              Reset
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 transition-colors"
          >
            Save changes
          </button>
        </div>
      </PageHead>

      <div className="flex flex-col gap-[18px] lg:flex-row lg:items-start">
        <SettingsNav active={active} onSelect={setActive} />

        <div className="min-w-0 flex-1">
          {active === "business" && (
            <BusinessProfileForm
              data={settings}
              errors={errors}
              onChange={update}
            />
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

          {active === "billing" && <BillingSettings />}
        </div>
      </div>
    </div>
  );
}