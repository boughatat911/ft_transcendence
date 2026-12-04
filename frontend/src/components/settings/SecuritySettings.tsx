"use client";

import { useState } from "react";
import SettingsCard from "./SettingsCard";
import { EditableFormField } from "./FormField";
import { useToast } from "@/components/ui/ToastProvider";
import { changePassword } from "@/lib/api/settings";
import { ShieldCheck } from "lucide-react";

type PasswordFieldKey = "currentPassword" | "newPassword" | "confirmPassword";

export default function SecuritySettings() {
  const { toast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState<Partial<Record<PasswordFieldKey, boolean>>>({});

  const [errors, setErrors] = useState<Partial<Record<PasswordFieldKey, string>>>({});

  const validatePassword = (pwd: string): string | undefined => {
    if (!pwd) return "Password is required";
    if (pwd.length < 8) return "Password must be at least 8 characters long";
    if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter";
    if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter";
    if (!/\d/.test(pwd)) return "Password must contain at least one number";
    return undefined;
  };

  const validateCurrentPassword = (pwd: string): string | undefined => {
    if (!pwd) return "Current password is required";
    return undefined;
  };

  const handleEditToggle = (key: string) => {
    const k = key as PasswordFieldKey;
    setIsEditing((prev) => ({ ...prev, [k]: !prev[k] }));
    setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  const handleCancel = (key: string) => {
    const k = key as PasswordFieldKey;
    if (k === "currentPassword") setCurrentPassword("");
    else if (k === "newPassword") setNewPassword("");
    else if (k === "confirmPassword") setConfirmPassword("");
    setIsEditing((prev) => ({ ...prev, [k]: false }));
    setErrors({});
  };

  const validateAll = (): boolean => {
    const newPwdError = validatePassword(newPassword);
    const confirmPwdError = newPassword !== confirmPassword ? "Passwords do not match" : undefined;
    const currentPwdError = validateCurrentPassword(currentPassword);

    setErrors({
      currentPassword: currentPwdError,
      newPassword: newPwdError,
      confirmPassword: confirmPwdError,
    });

    return !newPwdError && !confirmPwdError && !currentPwdError;
  };

  const handleSavePassword = async () => {
    if (!validateAll()) {
      toast("Please fix validation errors before saving", "info");
      return;
    }

    try {
      setIsSaving(true);
      await changePassword({
        currentPassword,
        newPassword,
      });

      toast("Password changed successfully", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsEditing({});
      setErrors({});
    } catch (error: any) {
      toast(error?.message || "Failed to change password", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges = currentPassword !== "" || newPassword !== "" || confirmPassword !== "";
  const canSave = hasChanges && Object.values(errors).every(e => !e);

  return (
    <SettingsCard title="Security & Access" subtitle="Password security and session authentication">
      <div className="space-y-4">
        {/* Two-Factor Authentication Section */}
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-100">
          <ShieldCheck className="h-5 w-5 text-indigo-600 shrink-0" />
          <div>
            <div className="text-xs font-semibold text-slate-800">
              Two-Factor Authentication (2FA)
            </div>
            <div className="text-[11.5px] text-slate-500">
              Protect your admin account with an authenticator app (Google Authenticator, Authy).
            </div>
          </div>
        </div>

        {/* Password Change Form */}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <EditableFormField
              label="Current Password"
              value={currentPassword}
              onChange={setCurrentPassword}
              placeholder="• • • • • • • •"
              type="password"
              error={errors.currentPassword}
              editKey="currentPassword"
              isEditing={isEditing}
              onEditToggle={handleEditToggle}
              onConfirm={handleSavePassword}
              onCancel={handleCancel}
              originalValue={isEditing.currentPassword ? "" : "••••••••••••"}
            />
          </div>

          <div>
            <EditableFormField
              label="New Password"
              value={newPassword}
              onChange={setNewPassword}
              placeholder="Enter new password"
              type="password"
              error={errors.newPassword}
              editKey="newPassword"
              isEditing={isEditing}
              onEditToggle={handleEditToggle}
              onConfirm={handleSavePassword}
              onCancel={handleCancel}
              originalValue=""
            />
          </div>

          <div>
            <EditableFormField
              label="Confirm New Password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Re-enter new password"
              type="password"
              error={errors.confirmPassword}
              editKey="confirmPassword"
              isEditing={isEditing}
              onEditToggle={handleEditToggle}
              onConfirm={handleSavePassword}
              onCancel={handleCancel}
              originalValue=""
            />
          </div>
        </div>

        {/* Password Requirements */}
        <div className="text-xs text-slate-500 space-y-1">
          <p>Password requirements:</p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li>At least 8 characters</li>
            <li>At least one uppercase letter (A-Z)</li>
            <li>At least one lowercase letter (a-z)</li>
            <li>At least one number (0-9)</li>
          </ul>
        </div>

        {/* Save Button */}
        {hasChanges && (
          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleSavePassword}
              disabled={isSaving || !canSave}
              className="inline-flex h-8 items-center justify-center rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {isSaving ? "Saving..." : "Save Password"}
            </button>
          </div>
        )}
      </div>
    </SettingsCard>
  );
}