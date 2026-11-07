import SettingsCard from "./SettingsCard";
import SettingRow from "./SettingRow";
import SelectField from "./SelectField";
import Switch from "@/components/ui/Switch";
import type { SettingsData } from "./settings";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "ar", label: "العربية" },
];

const dateFormats = [
  { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
  { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
];

type Props = {
  data: SettingsData;
  onChange: (changes: Partial<SettingsData>) => void;
};

export default function LanguageRegionForm({ data, onChange }: Props) {
  return (
    <SettingsCard title="Language & Region" subtitle="Applies to the whole workspace" padded={false}>
      <SettingRow
        title="Interface language"
        description="Français, العربية, and English are supported."
      >
        <SelectField
          inline
          label="Interface language"
          value={data.language}
          // choosing Arabic turns RTL on automatically; other languages turn it off
          onChange={(v) => onChange({ language: v, rtl: v === "ar" })}
          options={languages}
        />
      </SettingRow>

      <SettingRow
        title="Right-to-left layout"
        description="Automatically enabled when Arabic is selected."
      >
        <Switch
          label="Right-to-left layout"
          checked={data.rtl}
          onChange={(v) => onChange({ rtl: v })}
        />
      </SettingRow>

      <SettingRow title="Date format" description="Used across reports and exports.">
        <SelectField
          inline
          label="Date format"
          value={data.dateFormat}
          onChange={(v) => onChange({ dateFormat: v })}
          options={dateFormats}
        />
      </SettingRow>
    </SettingsCard>
  );
}