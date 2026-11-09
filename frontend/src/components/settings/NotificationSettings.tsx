import SettingsCard from "./SettingsCard";
import SettingRow from "./SettingRow";
import Switch from "@/components/ui/Switch";
import type { SettingsData } from "./settings";

type Props = {
  data: SettingsData;
  onChange: (changes: Partial<SettingsData>) => void;
};

export default function NotificationSettings({ data, onChange }: Props) {
  return (
    <SettingsCard title="Notifications" subtitle="Choose what SellerFlow alerts you about" padded={false}>
      <SettingRow title="Low stock alerts" description="When a product drops below its minimum level.">
        <Switch label="Low stock alerts" checked={data.notifyLowStock} onChange={(v) => onChange({ notifyLowStock: v })} />
      </SettingRow>
      <SettingRow title="Daily caisse summary" description="Sent when a cash session is closed.">
        <Switch label="Daily caisse summary" checked={data.notifyDailyCaisse} onChange={(v) => onChange({ notifyDailyCaisse: v })} />
      </SettingRow>
      <SettingRow title="Refund notifications" description="Every time an employee processes a refund.">
        <Switch label="Refund notifications" checked={data.notifyRefunds} onChange={(v) => onChange({ notifyRefunds: v })} />
      </SettingRow>
      <SettingRow title="Weekly AI insight digest" description="A summary of what changed in your business.">
        <Switch label="Weekly AI insight digest" checked={data.notifyWeeklyDigest} onChange={(v) => onChange({ notifyWeeklyDigest: v })} />
      </SettingRow>
    </SettingsCard>
  );
}