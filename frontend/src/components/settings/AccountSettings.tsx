"use client";

import { useState } from "react";
import SettingsCard from "./SettingsCard";
import { useSettings } from "./SettingsContext";
import { updateAccount } from "@/lib/api/settings";
import { useToast } from "@/components/ui/ToastProvider";
import { AuthContext } from "@/contexts/AuthContext";
import { useContext } from "react";
import { EditableFormField } from "./FormField";

// Use the exact same user type as AuthContext (matches backend)
type AuthUser = {
  id: number;
  FullName: string;
  email: string;
  phoneNumber: string | null;
  role: string;
  organization_id: number | null;
};

export default function AccountSettings() {
  const { settings, updateSettings } = useSettings();
  const authContext = useContext(AuthContext);
  const { toast } = useToast();

  // Use authUser from AuthContext directly (same as /profile page)
  // This gives us the real user data with FullName (capital F from backend)
  const authUser = authContext?.authUser as AuthUser | null;

  // Get fullName exactly like profile page does
  const fullname = authUser?.FullName ?? "User";

  // Original values (from authUser, the source of truth for account)
  // These get updated after successful save
  const [originalName, setOriginalName] = useState(fullname);
  const [originalEmail, setOriginalEmail] = useState(authUser?.email ?? "");
  const [originalPhone, setOriginalPhone] = useState(authUser?.phoneNumber ?? "");

  // Local state for editing
  const [fullName, setFullName] = useState(originalName);
  const [email, setEmail] = useState(originalEmail);
  const [phoneNumber, setPhoneNumber] = useState(originalPhone || "");
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState<Record<string, boolean>>({});

  // Generate initials - use current fullName for display
  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0].toUpperCase())
    .join("");

  // Enter edit mode
  const handleEditToggle = (key: string) => {
    setIsEditing((prev) => ({ ...prev, [key]: true }));
  };

  // Validate display name - check for multiple consecutive spaces and leading/trailing spaces
  const validateDisplayName = (name: string): string | undefined => {
    const trimmed = name.trim();
    if (trimmed.length === 0) return "Display name is required";
    if (trimmed.length < 2) return "Display name must have at least 2 characters";
    // Check for multiple consecutive spaces (e.g., "John   Doe")
    if (/\s{2,}/.test(name)) return "Display name should not contain multiple consecutive spaces";
    // Check for leading/trailing spaces
    if (name !== trimmed) return "Display name should not have leading or trailing spaces";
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

  // Cancel edit - revert to original value from authUser
  const handleCancel = (key: string) => {
    if (key === "fullName") setFullName(originalName);
    else if (key === "email") setEmail(originalEmail);
    else if (key === "phoneNumber") setPhoneNumber(originalPhone || "");
    setIsEditing((prev) => ({ ...prev, [key]: false }));
  };

  // Confirm edit - save to backend
  const handleConfirm = async () => {
    // Validate before saving
    const nameError = validateDisplayName(fullName);
    const phoneError = validatePhoneField(phoneNumber);

    if (nameError || phoneError) {
      toast("Please fix validation errors before saving", "info");
      return;
    }

    try {
      setIsSaving(true);
      await updateAccount({
        fullName,
        email,
        phoneNumber,
      });

      updateSettings({
        account: {
          ...settings.account,
          fullName,
          email,
          phoneNumber,
        },
      });

      // Update original values to the saved values so subsequent cancels revert correctly
      // and the display shows the saved value
      setOriginalName(fullName);
      setOriginalEmail(email);
      setOriginalPhone(phoneNumber || "");

      toast("Account profile updated successfully", "success");
      setIsEditing({});
    } catch (error: any) {
      toast(error?.message || "Failed to update account details", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges =
    fullName !== originalName ||
    email !== originalEmail ||
    phoneNumber !== (originalPhone || "");

  return (
    <SettingsCard
      title="Account Details"
      subtitle="Personal profile and login credentials"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 font-semibold text-white text-sm shadow-sm">
            {initials || "U"}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              {fullName}
            </h4>
            <p className="text-xs text-slate-500">
              {email || "Not provided"} · {authUser?.role || "Administrator"}
            </p>
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <EditableFormField
            label="Display Name"
            value={fullName}
            onChange={setFullName}
            placeholder="Your name"
            error={validateDisplayName(fullName)}
            editKey="fullName"
            isEditing={isEditing}
            onEditToggle={handleEditToggle}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            originalValue={originalName}
          />
          <EditableFormField
            label="Email Address"
            value={email}
            onChange={setEmail}
            placeholder="email@example.com"
            type="email"
            editKey="email"
            isEditing={isEditing}
            onEditToggle={handleEditToggle}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            originalValue={originalEmail}
          />
          <EditableFormField
            label="Phone"
            value={phoneNumber}
            onChange={setPhoneNumber}
            placeholder="+212 X XX XX XX XX"
            error={validatePhoneField(phoneNumber)}
            editKey="phoneNumber"
            isEditing={isEditing}
            onEditToggle={handleEditToggle}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            originalValue={originalPhone || ""}
          />
          <div className="space-y-2">
            <div className="flex h-6 items-center">
              <span className="text-xs font-semibold text-slate-700">Team Members</span>
            </div>
            <div className="relative flex h-[38px] items-center rounded-lg bg-slate-100 px-3">
              <span className="text-sm text-slate-800">
                {settings.team?.memberCount || 1}
              </span>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />
            </div>
          </div>
        </div>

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