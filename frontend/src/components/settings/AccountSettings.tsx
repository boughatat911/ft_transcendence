import SettingsCard from "./SettingsCard";
import FormField from "./FormField";
import { useSettings } from "./SettingsContext";

export default function AccountSettings() {
  const { settings } = useSettings();

  const initials = settings.account?.fullName
    ? settings.account.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ST";

  return (
    <SettingsCard
      title="Account Details"
      subtitle="Personal profile and login credentials"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 font-semibold text-white text-sm shadow-sm">
            {initials}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              {settings.account?.fullName || "Store Manager"}
            </h4>
            <p className="text-xs text-slate-500">
              {settings.account?.email || "admin@sellerflow.io"} · {settings.account?.role || "Administrator"}
            </p>
          </div>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <FormField
            label="Display Name"
            value={settings.account?.fullName || ""}
            onChange={() => {}}
            placeholder="Your name"
          />
          <FormField
            label="Email Address"
            type="email"
            value={settings.account?.email || ""}
            onChange={() => {}}
            placeholder="email@example.com"
          />
          <FormField
            label="Phone"
            value={settings.account?.phoneNumber || ""}
            onChange={() => {}}
            placeholder="+212 X XX XX XX XX"
          />
          <FormField
            label="Team Members"
            value={settings.team?.memberCount ? String(settings.team.memberCount) : "1"}
            onChange={() => {}}
            placeholder="1"
          />
        </div>
      </div>
    </SettingsCard>
  );
}
