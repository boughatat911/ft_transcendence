"use client";

import { useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { deleteCategory } from "@/lib/api/inventory";
import type { Category } from "./types";
import { errorMessage, Notice } from "./ui";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function DeleteCategoryDialog({
  category,
  onDeleted,
  onClose,
}: {
  category: Category;
  onDeleted: () => void;
  onClose: () => void;
}) {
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
      else setError(errorMessage(error));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <ConfirmDialog
        open
        title="Remove category"
        description={
          <div className="space-y-2">
            <p className="break-words text-slate-900">
              Remove <strong>{category.name}</strong>?
            </p>
            <p className="text-slate-500">
              Products in this category will become uncategorized. Their stock,
              prices, and history will be kept.
            </p>
            {error && <Notice error>{error}</Notice>}
          </div>
        }
        confirmLabel="Remove"
        tone="red"
        busy={busy}
        onConfirm={remove}
        onCancel={onClose}
      />
    </>
  );
}
