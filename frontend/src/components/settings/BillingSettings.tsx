import SettingsCard from "./SettingsCard";
import { CreditCard as CardIcon } from "lucide-react";

export default function BillingSettings() {
  return (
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
  );
}
