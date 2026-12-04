import SettingsCard from "./SettingsCard";
import SettingRow from "./SettingRow";
import SelectField from "./SelectField";
import type { SettingsData } from "./settings";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "es", label: "Spanish" },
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
        description="Français, Spanish, and English are supported."
      >
        <SelectField
          inline
          label="Interface language"
          value={data.language}
          onChange={(v) => onChange({ language: v })}
          options={languages}
        />
      </SettingRow>
    </SettingsCard>
  );
}