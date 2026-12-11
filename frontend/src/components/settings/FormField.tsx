"use client";

import { useId } from "react";
import { useTranslation } from "@/i18n/TranslationContext";
import { Pencil, X, Check } from "lucide-react";

type FormFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  error?: string;
  disabled?: boolean;
  editable?: boolean;
};

export default function FormField({
  label, value, onChange, placeholder, type = "text", error, disabled, editable = false,
}: FormFieldProps) {
  const { t } = useTranslation();
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          disabled={disabled}
          className={`h-[38px] w-full rounded-lg border bg-white px-3 text-[13.5px] outline-none focus:ring-[3px] ${
            error
              ? "border-red-500 focus:ring-red-50"
              : disabled
              ? "border-slate-200 bg-slate-50 cursor-not-allowed"
              : "border-slate-200 focus:border-indigo-600 focus:ring-indigo-50"
          }`}
        />
        {editable && !disabled && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
            {!value && (
              <button
                type="button"
                className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                aria-label={t("misc.addValue")}
              >
                <Pencil size={16} />
              </button>
            )}
            {value && (
              <button
                type="button"
                className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                aria-label={t("common.edit")}
              >
                <Pencil size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function EditableFormField({
  label, value, onChange, placeholder, type = "text", error, editKey,
  isEditing, onEditToggle, onConfirm, onCancel, originalValue,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  error?: string;
  editKey: string;
  isEditing: Record<string, boolean>;
  onEditToggle: (key: string) => void;
  onConfirm?: (key: string) => void;
  onCancel?: (key: string) => void;
  originalValue?: string;
}) {
  const { t } = useTranslation();
  const id = useId();
  const editing = isEditing[editKey] || false;

  const displayValue = value || (originalValue ?? t("misc.notProvided"));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-semibold text-slate-700">
          {label}
        </label>
        {editing ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onCancel ? onCancel(editKey) : onEditToggle(editKey)}
              className="p-1 text-slate-400 hover:text-red-500 transition-colors"
              aria-label={t("settings.cancelEditRevert")}
              title={t("settings.cancelEdit")}
            >
              <X size={16} />
            </button>
            <button
              type="button"
              onClick={() => onConfirm ? onConfirm(editKey) : onEditToggle(editKey)}
              className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
              aria-label={t("settings.confirmEditSave")}
              title={t("settings.confirmEdit")}
            >
              <Check size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onEditToggle(editKey)}
            className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
            aria-label={t("common.edit")}
          >
            <Pencil size={16} />
          </button>
        )}
      </div>
      {editing ? (
        <>
          <input
            id={id}
            type={type}
            value={value}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!!error}
            className={`h-[38px] w-full rounded-lg border bg-white px-3 text-[13.5px] outline-none focus:ring-[3px] ${
              error
                ? "border-red-500 focus:ring-red-50"
                : "border-slate-200 focus:border-indigo-600 focus:ring-indigo-50"
            }`}
          />
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </>
      ) : (
        <div className="h-[38px] relative flex items-center rounded-lg bg-slate-100 px-3">
          <span className="text-sm text-slate-800">
            {displayValue}
          </span>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"></div>
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}