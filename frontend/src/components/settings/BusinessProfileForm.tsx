import { useState } from "react";
import SettingsCard from "./SettingsCard";
import { EditableFormField } from "./FormField";
import { updateSettings as updateSettingsApi } from "@/lib/api/settings";
import { useToast } from "@/components/ui/ToastProvider";
import type { SettingsData, SettingsErrors } from "./settings";
import AccessDenied from "@/components/shared/AccessDenied";

type Props = {
  data: SettingsData;
  errors: SettingsErrors;
  onChange: (changes: Partial<SettingsData>) => void;
};

export default function BusinessProfileForm({ data, onChange }: Props) {
  const { toast } = useToast();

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
    if (trimmed.length === 0) return "Business name is required";
    if (trimmed.length < 2) return "Business name must have at least 2 characters";
    if (/\s{2,}/.test(name)) return "Business name should not contain multiple consecutive spaces";
    if (name !== trimmed) return "Business name should not have leading or trailing spaces";
    return undefined;
  };

  const validatePhoneField = (phoneValue: string): string | undefined => {
    const trimmed = phoneValue.trim();
    if (trimmed.length === 0) return undefined;
    if (trimmed.length !== 13) return "Enter a valid phone number, example: +212XXXXXXXXX";
    const regionPhone = trimmed.slice(0, 4);
    const numbers = trimmed.slice(4, trimmed.length);
    if (regionPhone !== "+212" || !/^\d{9}$/.test(numbers)) return "Enter a valid phone number, example: +212XXXXXXXXX";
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
      toast("Please fix validation errors before saving", "info");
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
        notifyLowStock: data.notifyLowStock,
        notifyDailyCaisse: data.notifyDailyCaisse,
        notifyRefunds: data.notifyRefunds,
        notifyWeeklyDigest: data.notifyWeeklyDigest,
      });

      onChange({
        businessName,
        phone,
        address,
      });

      setOriginalName(businessName);
      setOriginalPhone(phone);
      setOriginalAddress(address);

      toast("Changes saved successfully", "success");
      setIsEditing({});
    } catch (error: any) {
      toast(error?.message || "Failed to update business profile", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges =
    businessName !== originalName ||
    phone !== originalPhone ||
    address !== originalAddress;
  if ("admin" !== data.account.role)// short solution still can see data from console,
    return (<AccessDenied message="You don't have permission to view Business Profile." />);
  return (
    <SettingsCard title="Business Profile" subtitle="Shown on receipts and reports">
      <div className="space-y-3.5">
        <EditableFormField
          label="Business name"
          value={businessName}
          onChange={setBusinessName}
          placeholder="Atlas Cosmetics"
          error={validateDisplayName(businessName)}
          editKey="businessName"
          isEditing={isEditing}
          onEditToggle={handleEditToggle}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          originalValue={originalName}
        />

        <EditableFormField
          label="Phone"
          type="tel"
          value={phone}
          onChange={setPhone}
          placeholder="+212 X XX XX XX XX"
          error={validatePhoneField(phone)}
          editKey="phone"
          isEditing={isEditing}
          onEditToggle={handleEditToggle}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          originalValue={originalPhone}
        />

        <EditableFormField
          label="Address"
          value={address}
          onChange={setAddress}
          placeholder="Street, district, city"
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
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>
        )}
      </div>
    </SettingsCard>
  );
}