import SettingsCard from "./SettingsCard";
import FormField from "./FormField";
import SelectField from "./SelectField";
import type { SettingsData, SettingsErrors } from "./settings";

const businessTypes = [
  { value: "cosmetics", label: "Cosmetics" },
  { value: "clothing", label: "Clothing" },
  { value: "electronics", label: "Electronics" },
];

const currencies = [
  { value: "MAD", label: "MAD — Moroccan Dirham" },
  { value: "EUR", label: "EUR — Euro" },
];

type Props = {
  data: SettingsData;
  errors: SettingsErrors;
  onChange: (changes: Partial<SettingsData>) => void;
};

export default function BusinessProfileForm({ data, errors, onChange }: Props) {
  return (
    <SettingsCard title="Business Profile" subtitle="Shown on receipts and reports">
      <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <FormField
          label="Business name"
          value={data.businessName}
          onChange={(v) => onChange({ businessName: v })}
          placeholder="Atlas Cosmetics"
          error={errors.businessName}
        />
        <SelectField
          label="Business type"
          value={data.businessType}
          onChange={(v) => onChange({ businessType: v })}
          options={businessTypes}
        />
        <FormField
          label="Phone"
          type="tel"
          value={data.phone}
          onChange={(v) => onChange({ phone: v })}
          placeholder="+212 X XX XX XX XX"
          error={errors.phone}
        />
        <SelectField
          label="Currency"
          value={data.currency}
          onChange={(v) => onChange({ currency: v })}
          options={currencies}
        />
        <div className="sm:col-span-2">
          <FormField
            label="Address"
            value={data.address ?? ""}
            onChange={(v) => onChange({ address: v })}
            placeholder="Street, district, city"
          />
        </div>
      </div>
    </SettingsCard>
  );
}