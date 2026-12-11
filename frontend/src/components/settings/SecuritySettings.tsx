"use client";

import { useState, useId } from "react";
import SettingsCard from "./SettingsCard";
import { useToast } from "@/components/ui/ToastProvider";
import { changePassword } from "@/lib/api/settings";
import { Eye, EyeOff, KeyRound, Check, X } from "lucide-react";
import { useTranslation } from "@/i18n/TranslationContext";

function PasswordInput({
  label,
  value,
  onChange,
  placeholder,
  error,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  error?: string;
  autoFocus?: boolean;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={64}
          autoFocus={autoFocus}
          autoComplete="off"
          aria-invalid={!!error}
          className={`h-[38px] w-full rounded-lg border bg-white px-3 pr-9 text-[13.5px] outline-none transition-colors focus:ring-[3px] ${error
            ? "border-red-400 focus:ring-red-50"
            : "border-slate-200 focus:border-indigo-600 focus:ring-indigo-50"
            }`}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

const requirements = [
  { label: "8+ characters", test: (p: string) => p.length >= 8 },
  { label: "Uppercase (A-Z)", test: (p: string) => /[A-Z]/.test(p) },
  { label: "Lowercase (a-z)", test: (p: string) => /[a-z]/.test(p) },
  { label: "Number (0-9)", test: (p: string) => /\d/.test(p) },
];

function RequirementChecks({ password }: { password: string }) {
  if (!password) return null;

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      {requirements.map((req) => {
        const met = req.test(password);
        return (
          <span
            key={req.label}
            className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors ${met ? "text-emerald-600" : "text-slate-400"
              }`}
          >
            {met ? <Check size={12} /> : <X size={12} />}
            {req.label}
          </span>
        );
      })}
    </div>
  );
}

export default function SecuritySettings() {
  const { toast } = useToast();
  const { t } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const reset = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrors({});
  };

  const handleCancel = () => {
    reset();
    setIsOpen(false);
  };

  const validate = (): boolean => {
    const errs: Record<string, string | undefined> = {};
    if (!currentPassword) errs.currentPassword = t("settings.currentPasswordRequired");
    if (!newPassword) errs.newPassword = t("auth.newPasswordRequired");
    else if (newPassword.length < 8) errs.newPassword = t("auth.atLeast8Chars");
    else if (newPassword.length > 64) errs.newPassword = t("auth.max64Chars");
    else if (!/[A-Z]/.test(newPassword)) errs.newPassword = t("auth.needsUppercase");
    else if (!/[a-z]/.test(newPassword)) errs.newPassword = t("auth.needsLowercase");
    else if (!/\d/.test(newPassword)) errs.newPassword = t("auth.needsNumber");
    if (!confirmPassword) errs.confirmPassword = t("auth.pleaseConfirmPassword");
    else if (newPassword !== confirmPassword) errs.confirmPassword = t("auth.passwordsDontMatch");
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      setIsSaving(true);
      await changePassword({ currentPassword, newPassword });
      toast(t("settings.passwordChangedSuccess"), "success");
      reset();
      setIsOpen(false);
    } catch (error: any) {
      toast(error?.message || t("settings.failedChangePassword"), "error");
    } finally {
      setIsSaving(false);
    }
  };

  const allRequirementsMet = requirements.every((r) => r.test(newPassword));
  const passwordsMatch = newPassword === confirmPassword && confirmPassword !== "";
  const canSave = currentPassword !== "" && allRequirementsMet && passwordsMatch;

  return (
    <SettingsCard title={t("settings.securityAccess")} subtitle={t("settings.passwordSecurity")}>
      <div className="space-y-4 flex justify-center">
        {!isOpen ? (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:border-slate-300 transition-colors"
          >
            <KeyRound size={14} className="text-slate-500" />
            {t("settings.changePassword")}
          </button>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 w-full h-full p-6">
            <PasswordInput
              label={t("settings.currentPassword")}
              value={currentPassword}
              onChange={(v) => { setCurrentPassword(v); setErrors((e) => ({ ...e, currentPassword: undefined })); }}
              placeholder={t("settings.enterCurrentPassword")}
              error={errors.currentPassword}
              autoFocus
            />
            <div className="grid gap-3.5 sm:grid-cols-2 pt-4 pb-4">
              <div className="space-y-2">
                <PasswordInput
                  label={t("settings.newPassword")}
                  value={newPassword}
                  onChange={(v) => { setNewPassword(v); setErrors((e) => ({ ...e, newPassword: undefined })); }}
                  placeholder={t("settings.enterNewPassword")}
                  error={errors.newPassword}
                />
                <RequirementChecks password={newPassword} />
              </div>
              <PasswordInput
                label={t("settings.confirmNewPassword")}
                value={confirmPassword}
                onChange={(v) => { setConfirmPassword(v); setErrors((e) => ({ ...e, confirmPassword: undefined })); }}
                placeholder={t("settings.reenterNewPassword")}
                error={errors.confirmPassword}
              />
            </div>

            {confirmPassword && (
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium ${passwordsMatch ? "text-emerald-600" : "text-red-500"
                  }`}
              >
                {passwordsMatch ? <Check size={12} /> : <X size={12} />}
                {passwordsMatch ? t("auth.passwordsMatch") : t("auth.passwordsDontMatch")}
              </span>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || !canSave}
                className="inline-flex h-8 items-center justify-center rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {isSaving ? t("common.saving") : t("settings.updatePassword")}
              </button>
            </div>
          </div>
        )}
      </div>
    </SettingsCard>
  );
}
