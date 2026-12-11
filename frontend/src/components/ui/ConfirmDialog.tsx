"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { useTranslation } from "@/i18n/TranslationContext";

export type ConfirmTone = "red" | "green";

type Props = {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const baseBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer";

const toneStyles: Record<ConfirmTone, { confirm: string; icon: string }> = {
  red: {
    confirm: `${baseBtn} border-rose-600 bg-rose-600 text-white hover:bg-rose-700`,
    icon: "text-rose-600",
  },
  green: {
    confirm: `${baseBtn} border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700`,
    icon: "text-emerald-600",
  },
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = "red",
  busy = false,
  onConfirm,
  onCancel,
}: Props) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  if (!open) return null;

  const styles = toneStyles[tone];

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
        <h2
          id={titleId}
          className="min-w-0 break-words text-lg font-semibold"
        >
          {title}
        </h2>
        <button
          type="button"
          aria-label={t("misc.closeDialog")}
          disabled={busy}
          onClick={onCancel}
          className={`${baseBtn} border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shrink-0 !px-3`}
        >
          <X aria-hidden="true" size={18} />
        </button>
      </div>
      <div className="p-5 sm:p-6">
        <div className="space-y-4">
          {description && (
            <div className="text-sm leading-relaxed text-slate-600">
              {description}
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <button
              autoFocus
              type="button"
              disabled={busy}
              onClick={onCancel}
              className={`${baseBtn} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}
            >
              {cancelLabel ?? t("common.cancel")}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className={styles.confirm}
            >
              {busy ? t("misc.pleaseWait") : (confirmLabel ?? t("common.confirm"))}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
