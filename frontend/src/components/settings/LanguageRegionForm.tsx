import { useContext } from "react";
import SettingsCard from "./SettingsCard";
import SettingRow from "./SettingRow";
import SelectField from "./SelectField";
import type { SettingsData } from "./settings";
import { isLocale, useTranslation } from "@/i18n/TranslationContext";
import { updateSettings as updateSettingsApi } from "@/lib/api/settings";
import { useToast } from "@/components/ui/ToastProvider";
import { AuthContext } from "@/contexts/AuthContext";

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "es", label: "Español" },
];

type Props = {
  data: SettingsData;
  onChange: (changes: Partial<SettingsData>) => void;
};

export default function LanguageRegionForm({ data, onChange }: Props) {
  const { t, setLocale } = useTranslation();
  const { toast } = useToast();
  const auth = useContext(AuthContext);

  const handleLanguageChange = async (v: string) => {
    if (!isLocale(v)) return;
    onChange({ language: v });
    setLocale(v);
    if (auth?.isLoggedIn && auth?.hasOrg && auth?.authUser?.role !== "super_admin") {
      try {
        await updateSettingsApi({ language: v });
      } catch (error: any) {
        toast(error?.message || t("settings.failedUpdateLanguage"), "error");
      }
    }
  };

  return (
    <SettingsCard title={t("settings.languageRegion")} subtitle={t("settings.appliesWorkspace")} padded={false}>
      <SettingRow
        title={t("settings.interfaceLanguage")}
        description={t("settings.languagesSupported")}
      >
        <SelectField
          inline
          label={t("settings.interfaceLanguage")}
          value={data.language}
          onChange={handleLanguageChange}
          options={languages}
        />
      </SettingRow>
    </SettingsCard>
  );
}