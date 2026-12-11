"use client";

import { useState, useRef } from "react";
import SettingsCard from "./SettingsCard";
import { useSettings } from "./SettingsContext";
import { updateAccount } from "@/lib/api/settings";
import { useToast } from "@/components/ui/ToastProvider";
import { AuthContext } from "@/contexts/AuthContext";
import { useContext } from "react";
import { EditableFormField } from "./FormField";
import { Camera, Trash2 } from "lucide-react";
import { authFetch } from "@/utils/api";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useTranslation } from "@/i18n/TranslationContext";

import { AuthUser } from "@/types/settings";

async function isValidImage(file: File): Promise<boolean> {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // JPEG
  const isJpeg =
    bytes[0] === 0xFF &&
    bytes[1] === 0xD8 &&
    bytes[2] === 0xFF;

  // PNG
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4E &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0D &&
    bytes[5] === 0x0A &&
    bytes[6] === 0x1A &&
    bytes[7] === 0x0A;

  // WEBP
  const isWebp =
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";

  return isJpeg || isPng || isWebp;
}

export default function AccountSettings() {
  const { settings, updateSettings } = useSettings();
  const authContext = useContext(AuthContext);
  const { toast } = useToast();
  const { t } = useTranslation();

  const authUser = authContext?.authUser as AuthUser | null;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fullname = authUser?.FullName ?? "User";

  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [showDeleteAvatar, setShowDeleteAvatar] = useState(false);

  const [originalName, setOriginalName] = useState(fullname);
  const [originalPhone, setOriginalPhone] = useState(authUser?.phoneNumber ?? "");

  const [fullName, setFullName] = useState(originalName);
  const [phoneNumber, setPhoneNumber] = useState(originalPhone || "");
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState<Record<string, boolean>>({});

  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0].toUpperCase())
    .join("");

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setAvatarError(t("settings.onlyImageTypes"));
      event.target.value = "";
      return;
    }
    if (!(await isValidImage(file))) {
      setAvatarError(t("settings.invalidImageFile"));
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError(t("settings.imageTooLarge"));
      event.target.value = "";
      return;
    }

    try {
      setIsUploading(true);
      setAvatarError("");
      const formData = new FormData();
      formData.append("image", file);

      const response = await authFetch("/users/profile-picture", {
        method: "PATCH",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || t("settings.failedUploadImage"));
      }

      const data = await response.json();
      authContext?.setAuthUser((prev: any) => ({
        ...prev,
        profile_picture: data.profile_picture,
      }));
      toast(t("settings.profilePictureUpdated"), "success");
    } catch (error) {
      setAvatarError(error instanceof Error ? error.message : t("settings.uploadFailed"));
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleDeleteAvatar = async () => {
    setShowDeleteAvatar(false);
    try {
      setIsDeleting(true);
      setAvatarError("");
      const response = await authFetch("/users/profile-picture", {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || t("settings.failedDeleteImage"));
      }
      authContext?.setAuthUser((prev: any) => ({
        ...prev,
        profile_picture: null,
      }));
      toast(t("settings.profilePictureRemoved"), "success");
    } catch (error) {
      setAvatarError(error instanceof Error ? error.message : t("settings.deleteFailed"));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditToggle = (key: string) => {
    setIsEditing((prev) => ({ ...prev, [key]: true }));
  };

  const validateDisplayName = (name: string): string | undefined => {
    const trimmed = name.trim();
    if (trimmed.length === 0) return t("settings.displayNameRequired");
    if (trimmed.length < 2) return t("settings.displayNameMin");
    if (trimmed.length > 50) return t("settings.displayNameMax");
    if (/\s{2,}/.test(name)) return t("settings.displayNameNoSpaces");
    if (name !== trimmed) return t("settings.displayNameNoTrim");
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

  const handleCancel = (key: string) => {
    if (key === "fullName") setFullName(originalName);
    else if (key === "phoneNumber") setPhoneNumber(originalPhone || "");
    setIsEditing((prev) => ({ ...prev, [key]: false }));
  };

  const handleConfirm = async () => {
    const nameError = validateDisplayName(fullName);
    const phoneError = validatePhoneField(phoneNumber);

    if (nameError || phoneError) {
      toast(t("settings.fixValidationErrors"), "info");
      return;
    }

    try {
      setIsSaving(true);
      await updateAccount({
        fullName,
        email: authUser?.email ?? "",
        phoneNumber,
      });

      updateSettings({
        account: {
          ...settings.account,
          fullName,
          email: authUser?.email ?? "",
          phoneNumber,
        },
      });

      setOriginalName(fullName);
      setOriginalPhone(phoneNumber || "");

      toast(t("settings.accountProfileUpdated"), "success");
      setIsEditing({});
    } catch (error: any) {
      toast(error?.message || t("settings.failedUpdateAccount"), "error");
    } finally {
      setIsSaving(false);
    }
  };

  const hasChanges =
    fullName !== originalName ||
    phoneNumber !== (originalPhone || "");

  return (
    <SettingsCard
      title={t("settings.accountDetails")}
      subtitle={t("settings.personalProfile")}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
          <div className="relative size-20 shrink-0 group">
            <div className="flex size-full items-center justify-center overflow-hidden rounded-full border-4 border-violet-100 bg-gradient-to-br from-indigo-600 to-violet-600 font-bold text-white text-2xl shadow-sm">
              {(authContext?.authUser as any)?.profile_picture ? (
                <img
                  src={(authContext?.authUser as any).profile_picture}
                  alt={t("misc.profilePicture")}
                  className="size-full object-cover"
                />
              ) : (
                initials || "U"
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-md transition hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
              title={t("settings.changeProfilePicture")}
            >
              <Camera size={13} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div className="min-w-0">
            <h4 className="text-lg font-semibold text-slate-900 overflow-hidden">
              {fullName}
            </h4>
            <hr className="p-0.5 border-t"/>
            <p className="text-sm text-3xl text-gray-400">
              {authUser?.email ?? ""}
            </p>
            {(authContext?.authUser as any)?.profile_picture && (
              <button
                type="button"
                onClick={() => setShowDeleteAvatar(true)}
                disabled={isDeleting}
                className="mt-1 inline-flex items-center gap-1 text-[11px] text-red-500 hover:text-red-700 transition-colors disabled:opacity-50"
              >
                <Trash2 size={11} />
                {isDeleting ? t("settings.removing") : t("settings.removePhoto")}
              </button>
            )}
            {isUploading && (
              <p className="mt-1 text-[11px] text-indigo-600">{t("settings.uploading")}</p>
            )}
            {avatarError && (
              <p className="mt-1 text-[11px] text-red-500">{avatarError}</p>
            )}
          </div>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <EditableFormField
            label={t("settings.displayName")}
            value={fullName}
            onChange={setFullName}
            placeholder={t("settings.yourNamePlaceholder")}
            error={validateDisplayName(fullName)}
            editKey="fullName"
            isEditing={isEditing}
            onEditToggle={handleEditToggle}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            originalValue={originalName}
          />
          <EditableFormField
            label={t("settings.phone")}
            value={phoneNumber}
            onChange={setPhoneNumber}
            placeholder={t("settings.phonePlaceholder")}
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
              <span className="text-xs font-semibold text-slate-700">{t("settings.teamMembers")}</span>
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
              {isSaving ? t("common.saving") : t("common.save")}
            </button>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={showDeleteAvatar}
        title={t("settings.deleteProfilePicture")}
        description={t("settings.deleteProfilePictureConfirm")}
        confirmLabel={t("common.delete")}
        tone="red"
        onConfirm={handleDeleteAvatar}
        onCancel={() => setShowDeleteAvatar(false)}
      />
    </SettingsCard>
  );
}