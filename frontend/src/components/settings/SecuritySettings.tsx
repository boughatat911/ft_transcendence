import SettingsCard from "./SettingsCard";
import FormField from "./FormField";
import { ShieldCheck } from "lucide-react";

export default function SecuritySettings() {
  return (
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
  );
}
