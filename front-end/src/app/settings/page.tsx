"use client";

import { useState, useEffect } from "react";
import PageHead from "@/components/ui/PageHead";
import SettingsNav from "@/components/settings/SettingsNav";
import SettingsCard from "@/components/settings/SettingsCard";
import SettingRow from "@/components/settings/SettingRow";
import FormField from "@/components/settings/FormField";
import SelectField from "@/components/settings/SelectField";
import Switch from "@/components/ui/Switch";
import BusinessProfileForm from "@/components/settings/BusinessProfileForm";
import LanguageRegionForm from "@/components/settings/LanguageRegionForm";
import NotificationSettings from "@/components/settings/NotificationSettings";
import EmployeeAvatar from "@/components/sales/EmployeeAvatar";
import StatusBadge from "@/components/sales/StatusBadge";
import {
  defaultSettings,
  validateSettings,
  type SectionId,
  type SettingsData,
  type SettingsErrors,
} from "@/components/settings/settings";
import { Check, RotateCcw, ShieldCheck, CreditCard as CardIcon } from "lucide-react";

export default function SettingsPage() {
  const [active, setActive] = useState<SectionId>("business");
  // Expected response: SettingsData (business profile, language/region, notifications)
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [errors, setErrors] = useState<SettingsErrors>({});
  const [toast, setToast] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // Auto-dismiss save feedback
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
  };

  const handleSave = () => {
    const found = validateSettings(settings);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setActive("business"); // redirect to section that has errors
      return;
    }

    // Payload: SettingsData
    console.log("Saving settings:", settings);
    setIsDirty(false);
    setToast("Changes saved successfully");
  };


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
          {/* Business Profile */}
          {active === "business" && (
            <BusinessProfileForm
              data={settings}
              errors={errors}
              onChange={update}
            />
          )}

          {/* Language & Region */}
          {active === "language" && (
            <LanguageRegionForm data={settings} onChange={update} />
          )}

          {/* Notifications */}
          {active === "notifications" && (
            <NotificationSettings data={settings} onChange={update} />
          )}

          {/* Account Settings */}
          {active === "account" && (
            <SettingsCard
              title="Account Details"
              subtitle="Personal profile and login credentials"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 font-semibold text-white text-sm shadow-sm">
                    ST
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Store Manager
                    </h4>
                    <p className="text-xs text-slate-500">
                      admin@sellerflow.io · Administrator
                    </p>
                  </div>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <FormField
                    label="Display Name"
                    value="Store Admin"
                    onChange={() => {}}
                    placeholder="Your name"
                  />
                  <FormField
                    label="Email Address"
                    type="email"
                    value="admin@sellerflow.io"
                    onChange={() => {}}
                    placeholder="email@example.com"
                  />
                </div>
              </div>
            </SettingsCard>
          )}

          {/* Employees & Team */}
          {active === "team" && (
            <SettingsCard
              title="Employees & Permissions"
              subtitle="Manage store staff and cashier permissions"
              padded={false}
            >
              <div className="divide-y divide-slate-100">
                {[
                  { name: "Sara B.", role: "Cashier / Sales", email: "sara@store.com", color: "green" as const, active: true },
                  { name: "Youssef K.", role: "Inventory Lead", email: "youssef@store.com", color: "sky" as const, active: true },
                  { name: "Imane R.", role: "Assistant Manager", email: "imane@store.com", color: "amber" as const, active: true },
                ].map((emp) => (
                  <div
                    key={emp.email}
                    className="flex items-center justify-between px-[18px] py-3.5 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <EmployeeAvatar name={emp.name} color={emp.color} />
                      <div>
                        <div className="text-[13.5px] font-semibold text-slate-800">
                          {emp.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {emp.role} · {emp.email}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status="paid" label="Active" />
                  </div>
                ))}
              </div>
            </SettingsCard>
          )}

          {/* Caisse Settings */}
          {active === "caisse" && (
            <SettingsCard
              title="Caisse & Register Settings"
              subtitle="Configure drawer limits and receipt rules"
              padded={false}
            >
              <SettingRow
                title="Require starting cash float"
                description="Prompt cashier to count and verify drawer cash before starting sales."
              >
                <Switch label="Require cash float" checked={true} onChange={() => {}} />
              </SettingRow>
              <SettingRow
                title="Automatic receipt printing"
                description="Send print command to thermal receipt printer on payment completion."
              >
                <Switch label="Auto receipt" checked={false} onChange={() => {}} />
              </SettingRow>
              <SettingRow
                title="Drawer disparity threshold"
                description="Flag cash differences exceeding 50 MAD during session closing."
              >
                <SelectField
                  inline
                  label="Threshold"
                  value="50"
                  onChange={() => {}}
                  options={[
                    { value: "20", label: "20 MAD" },
                    { value: "50", label: "50 MAD" },
                    { value: "100", label: "100 MAD" },
                  ]}
                />
              </SettingRow>
            </SettingsCard>
          )}

          {/* Security */}
          {active === "security" && (
            <SettingsCard
              title="Security & Access"
              subtitle="Password security and session authentication"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <ShieldCheck className="h-5 w-5 text-indigo-600 shrink-0" />
                  <div>
                    <div className="text-xs font-semibold text-slate-800">
                      Two-Factor Authentication (2FA)
                    </div>
                    <div className="text-[11.5px] text-slate-500">
                      Protect your admin account with an authenticator app (Google Authenticator, Authy).
                    </div>
                  </div>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <FormField
                    label="Current Password"
                    type="password"
                    value="••••••••••••"
                    onChange={() => {}}
                  />
                  <FormField
                    label="New Password"
                    type="password"
                    value=""
                    onChange={() => {}}
                    placeholder="Enter new password"
                  />
                </div>
              </div>
            </SettingsCard>
          )}

          {/* Billing */}
          {active === "billing" && (
            <SettingsCard
              title="Subscription & Billing"
              subtitle="Manage your store plan and invoices"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
                      <CardIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        SellerFlow Pro Store Plan
                      </div>
                      <div className="text-xs text-slate-500">
                        299 MAD / month · Renews on Nov 1, 2026
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    Active
                  </span>
                </div>
              </div>
            </SettingsCard>
          )}
        </div>
      </div>
    </div>
  );
}
