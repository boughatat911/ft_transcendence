import { useState } from "react";
import SettingsCard from "./SettingsCard";
import { EditableFormField } from "./FormField";
import SelectField from "./SelectField";
import { updateSettings as updateSettingsApi } from "@/lib/api/settings";
import { useToast } from "@/components/ui/ToastProvider";
import type { SettingsData, SettingsErrors } from "./settings";

const businessTypes = [
  { value: "cosmetics", label: "Cosmetics" },
  { value: "clothing", label: "Clothing" },
  { value: "electronics", label: "Electronics" },
  { value: "other", label: "Other" },
];

type Props = {
  data: SettingsData;
  errors: SettingsErrors;
  onChange: (changes: Partial<SettingsData>) => void;
};

export default function BusinessProfileForm({ data, errors, onChange }: Props) {
  const { toast } = useToast();

  // Original values (from data, the source of truth for business profile)
  // These get updated after successful save
  const [originalName, setOriginalName] = useState(data.businessName);
  const [originalPhone, setOriginalPhone] = useState(data.phone ?? "");
  const [originalAddress, setOriginalAddress] = useState(data.address ?? "");
  const [originalBusinessType, setOriginalBusinessType] = useState(data.businessType || "");

  // Local state for editing
  const [businessName, setBusinessName] = useState(originalName);
  const [phone, setPhone] = useState(originalPhone);
  const [address, setAddress] = useState(originalAddress);

  // Business type is not editabled via form but can be changed
  const [businessType, setBusinessType] = useState(data.businessType || "");
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState<Record<string, boolean>>({});

  // Validate display name - check for multiple consecutive spaces and leading/trailing spaces
  const validateDisplayName = (name: string): string | undefined => {
    const trimmed = name.trim();
    if (trimmed.length === 0) return "Business name is required";
    if (trimmed.length < 2) return "Business name must have at least 2 characters";
    // Check for multiple consecutive spaces (e.g., "Atlas   Cosmetics")
    if (/\s{2,}/.test(name)) return "Business name should not contain multiple consecutive spaces";
    // Check for leading/trailing spaces
    if (name !== trimmed) return "Business name should not have leading or trailing spaces";
    return undefined;
  };

  // Validate phone - only if provided
  const validatePhoneField = (phoneValue: string): string | undefined => {
    const trimmed = phoneValue.trim();
    if (trimmed.length === 0) return undefined; // Empty phone is allowed (shown as "Not provided")
    if (trimmed.length !== 13) return "Enter a valid phone number, example: +212XXXXXXXXX";
    const regionPhone = trimmed.slice(0, 4);
    const numbers = trimmed.slice(4, trimmed.length);
    if (regionPhone !== "+212" || !/^\d{9}$/.test(numbers)) return "Enter a valid phone number, example: +212XXXXXXXXX";
    return undefined;
  };

  // Enter edit mode
  const handleEditToggle = (key: string) => {
    setIsEditing((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Cancel edit - revert to original value from data
  const handleCancel = (key: string) => {
    if (key === "businessName") setBusinessName(originalName);
    else if (key === "phone") setPhone(originalPhone);
    else if (key === "address") setAddress(originalAddress);
    setIsEditing((prev) => ({ ...prev, [key]: false }));
  };

  // Confirm edit - save to backend
  const handleConfirm = async () => {
    // Validate before saving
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
        businessType,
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
        businessType,
        phone,
        address,
      });

      // Update original values to the saved values so subsequent cancels revert correctly
      // and the display shows the saved value
      setOriginalName(businessName);
      setOriginalBusinessType(businessType);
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
    businessType !== originalBusinessType ||
    phone !== originalPhone ||
    address !== originalAddress;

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

        <SelectField
          label="Business type"
          value={businessType}
          onChange={setBusinessType}
          options={businessTypes}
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