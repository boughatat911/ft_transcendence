import SettingsCard from "./SettingsCard";
import SettingRow from "./SettingRow";
import SelectField from "./SelectField";
import Switch from "@/components/ui/Switch";

export default function CaisseSettings() {
  return (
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
  );
}
