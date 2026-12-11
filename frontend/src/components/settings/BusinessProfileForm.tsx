import { useState } from "react";
import SettingsCard from "./SettingsCard";
import { EditableFormField } from "./FormField";
import { updateSettings as updateSettingsApi } from "@/lib/api/settings";
import { useToast } from "@/components/ui/ToastProvider";
import type { SettingsData } from "./settings";
import AccessDenied from "@/components/shared/AccessDenied";
import { useTranslation } from "@/i18n/TranslationContext";

type Props = {
  data: SettingsData;
  onChange: (changes: Partial<SettingsData>) => void;
};

export default function BusinessProfileForm({ data, onChange }: Props) {
  const { toast } = useToast();
  const { t } = useTranslation();

  const [originalName, setOriginalName] = useState(data.businessName);
  const [originalPhone, setOriginalPhone] = useState(data.phone ?? "");
  const [originalAddress, setOriginalAddress] = useState(data.address ?? "");

  const [businessName, setBusinessName] = useState(originalName);
  const [phone, setPhone] = useState(originalPhone);
  const [address, setAddress] = useState(originalAddress);

  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState<Record<string, boolean>>({});

  const validateDisplayName = (name: string): string | undefined => {
    const trimmed = name.trim();
    if (trimmed.length === 0) return t("settings.businessNameRequired");
    if (trimmed.length < 2) return t("settings.businessNameMin");
    if (/\s{2,}/.test(name)) return t("settings.businessNameNoSpaces");
    if (name !== trimmed) return t("settings.businessNameNoTrim");
    return undefined;
  };

  const validatePhoneField = (phoneValue: string): string | undefined => {
    const trimmed = phoneValue.trim();
    if (trimmed.length === 0) return undefined;
    if (trimmed.length !== 13) return t("settings.validPhoneNumber");
    const regionPhone = trimmed.slice(0, 4);
    const numbers = trimmed.slice(4, trimmed.length);
    if (regionPhone !== "+212" || !/^\d{9}$/.test(numbers)) return t("settings.validPhoneNumber");
    return undefined;
  };

  const handleEditToggle = (key: string) => {
    setIsEditing((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCancel = (key: string) => {
    if (key === "businessName") setBusinessName(originalName);
    else if (key === "phone") setPhone(originalPhone);
    else if (key === "address") setAddress(originalAddress);
    setIsEditing((prev) => ({ ...prev, [key]: false }));
  };

  const handleConfirm = async () => {
    const nameError = validateDisplayName(businessName);
    const phoneError = validatePhoneField(phone);

    if (nameError || phoneError) {
      toast(t("settings.fixValidationErrors"), "info");
      return;
    }

    try {
      setIsSaving(true);
      await updateSettingsApi({
        businessName,
        phone,
        city: data.city,
        address,
        language: data.language,
      });

      onChange({
        businessName,
        phone,
        address,
      });

      setOriginalName(businessName);
      setOriginalPhone(phone);
      setOriginalAddress(address);

      toast(t("settings.changesSavedSuccess"), "success");
      setIsEditing({});
    } catch (error: any) {
      toast(error?.message || t("settings.failedUpdateBusiness"), "error");
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges =
    businessName !== originalName ||
    phone !== originalPhone ||
    address !== originalAddress;
  if ("admin" !== data.account.role)
    return (<AccessDenied message={t("settings.noPermissionBusiness")} />);
  return (
    <SettingsCard title={t("settings.businessProfile")} subtitle={t("settings.shownOnReceipts")}>
      <div className="space-y-3.5">
        <EditableFormField
          label={t("settings.businessName")}
          value={businessName}
          onChange={setBusinessName}
          placeholder={t("misc.businessNamePlaceholder")}
          error={validateDisplayName(businessName)}
          editKey="businessName"
          isEditing={isEditing}
          onEditToggle={handleEditToggle}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          originalValue={originalName}
        />

        <EditableFormField
          label={t("settings.phone")}
          type="tel"
          value={phone}
          onChange={setPhone}
          placeholder={t("settings.phonePlaceholder")}
          error={validatePhoneField(phone)}
          editKey="phone"
          isEditing={isEditing}
          onEditToggle={handleEditToggle}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          originalValue={originalPhone}
        />

        <EditableFormField
          label={t("settings.address")}
          value={address}
          onChange={setAddress}
          placeholder={t("misc.addressPlaceholder")}
          editKey="address"
          isEditing={isEditing}
          onEditToggle={handleEditToggle}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          originalValue={originalAddress}
        />

        {hasChanges && (
          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isSaving}
              className="inline-flex h-8 items-center justify-center rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {isSaving ? t("common.saving") : t("common.save")}
            </button>
          </div>
        )}
      </div>
    </SettingsCard>
  );
}