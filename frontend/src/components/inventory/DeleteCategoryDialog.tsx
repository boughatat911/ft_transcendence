"use client";

import { useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { deleteCategory } from "@/lib/api/inventory";
import type { Category } from "./types";
import { errorMessage, Notice } from "./ui";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useTranslation } from "@/i18n/TranslationContext";

export default function DeleteCategoryDialog({
  category,
  onDeleted,
  onClose,
}: {
  category: Category;
  onDeleted: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);

  async function remove() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      await deleteCategory(category.id);
      onDeleted();
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) onDeleted();
      else setError(errorMessage(error, t('inv.unableToComplete')));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <ConfirmDialog
        open
        title={t('inv.removeCategoryTitle')}
        description={
          <div className="space-y-2">
            <p className="break-words text-slate-900">
              {t('inv.removeCategoryConfirm', { name: category.name })}
            </p>
            <p className="text-slate-500">
              {t('inv.removeCategoryDescription')}
            </p>
            {error && <Notice error>{error}</Notice>}
          </div>
        }
        confirmLabel={t('common.remove')}
        tone="red"
        busy={busy}
        onConfirm={remove}
        onCancel={onClose}
      />
    </>
  );
}
