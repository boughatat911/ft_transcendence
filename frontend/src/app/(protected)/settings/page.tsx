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
import { useToast } from "@/components/ui/ToastProvider";
import { SettingsProvider } from "@/components/settings/SettingsContext";

export default function SettingsPage() {
  return (
    <SettingsProvider>
      <SettingsPageInner />
    </SettingsProvider>
  );
}

function SettingsPageInner() {
  const [active, setActive] = useState<SectionId>("business");
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [isDirty, setIsDirty] = useState(false);
  const [isSettingsLoaded, setIsSettingsLoaded] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const apiBase = getApiBase();
        const res = await authFetch(`${apiBase}/settings`);
        if (res.ok) {
          const data = await res.json();
          const loadedSettings = {
            businessName: data.businessName || defaultSettings.businessName,
            businessType: data.businessType || defaultSettings.businessType,
            phone: data.phone || defaultSettings.phone,
            city: data.city || "",
            address: data.address || defaultSettings.address,
            language: data.language || defaultSettings.language,
            rtl: data.rtl ?? defaultSettings.rtl,
            dateFormat: data.date_format || defaultSettings.dateFormat,
            notifyLowStock: data.notifyLowStock ?? defaultSettings.notifyLowStock,
            notifyDailyCaisse: data.notifyDailyCaisse ?? defaultSettings.notifyDailyCaisse,
            notifyRefunds: data.notifyRefunds ?? defaultSettings.notifyRefunds,
            notifyWeeklyDigest: data.notifyWeeklyDigest ?? defaultSettings.notifyWeeklyDigest,
            account: data.account || {
              id: 0,
              fullName: "",
              email: "",
              phoneNumber: "",
              role: "",
            },
            team: data.team || { memberCount: 0 },
            billing: data.billing || {
              plan: "SellerFlow Pro Store Plan",
              price: "299 MAD / month",
              renewsOn: "Nov 1, 2026",
              status: "Active",
            },
          };
        }
      } catch (error) {
        console.warn("Could not load settings from backend:", error);
      } finally {
        setIsSettingsLoaded(true);
      }
    };

    loadSettings();
  }, []);

  // We'll use a simpler approach - manage settings in local state and pass to children
  const [settings, setSettings] = useState<SettingsData>({
    businessName: "",
    businessType: "",
    phone: "",
    city: "",
    address: "",
    language: "en",
    rtl: false,
    dateFormat: "DD/MM/YYYY",
    notifyLowStock: true,
    notifyDailyCaisse: true,
    notifyRefunds: true,
    notifyWeeklyDigest: false,
    account: { id: 0, fullName: "", email: "", phoneNumber: "", role: "" },
    team: { memberCount: 0 },
    billing: { plan: "SellerFlow Pro Store Plan", price: "299 MAD / month", renewsOn: "Nov 1, 2026", status: "Active" },
  });
  const [initialSettings, setInitialSettings] = useState<SettingsData | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const apiBase = getApiBase();
        const res = await authFetch(`${apiBase}/settings`);
        if (res.ok) {
          const data = await res.json();
          const loadedSettings: SettingsData = {
            businessName: data.businessName || defaultSettings.businessName,
            businessType: data.businessType || defaultSettings.businessType,
            phone: data.phone || defaultSettings.phone,
            city: data.city || "",
            address: data.address || defaultSettings.address,
            language: data.language || defaultSettings.language,
            rtl: data.rtl ?? defaultSettings.rtl,
            dateFormat: data.date_format || defaultSettings.dateFormat,
            notifyLowStock: data.notifyLowStock ?? defaultSettings.notifyLowStock,
            notifyDailyCaisse: data.notifyDailyCaisse ?? defaultSettings.notifyDailyCaisse,
            notifyRefunds: data.notifyRefunds ?? defaultSettings.notifyRefunds,
            notifyWeeklyDigest: data.notifyWeeklyDigest ?? defaultSettings.notifyWeeklyDigest,
            account: data.account || { id: 0, fullName: "", email: "", phoneNumber: "", role: "" },
            team: data.team || { memberCount: 0 },
            billing: data.billing || { plan: "SellerFlow Pro Store Plan", price: "299 MAD / month", renewsOn: "Nov 1, 2026", status: "Active" },
          };
          setSettings(loadedSettings);
          setInitialSettings(loadedSettings);
        }
      } catch (error) {
        console.warn("Could not load settings from backend:", error);
      } finally {
        setIsSettingsLoaded(true);
      }
    };

    loadSettings();
  }, []);

  const update = (changes: Partial<SettingsData>) => {
    setSettings((prev) => ({ ...prev, ...changes }));
    setIsDirty(true);
  };

  const handleReset = () => {
    if (initialSettings) {
      setSettings(initialSettings);
    } else {
      setSettings(defaultSettings as SettingsData);
    }
    setErrors({});
    setIsDirty(false);
    try {
      localStorage.removeItem("sellerflow_settings");
    } catch (error) {
      console.error("Failed to reset settings:", error);
    }
  };

  const hasActualChanges = () => {
    if (!initialSettings) return isDirty;
    return JSON.stringify(settings) !== JSON.stringify(initialSettings);
  };

  const handleSave = async () => {
    if (!hasActualChanges()) {
      toast("No changes to save", "info");
      return;
    }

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
        toast("Changes saved successfully", "success");
        setIsDirty(false);
        setInitialSettings(settings);
      } else {
        const errData = await res.json().catch(() => ({}));
        toast(errData.message || "Failed to save settings", "error");
      }
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast("Failed to save settings. Please try again.", "error");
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