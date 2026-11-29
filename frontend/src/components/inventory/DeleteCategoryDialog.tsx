"use client";

import { useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { deleteCategory } from "@/lib/api/inventory";
import type { Category } from "./types";
import { buttonClass, errorMessage, InventoryDialog, Notice } from "./ui";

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
      // A previous request or another user may already have removed it.
      if (error instanceof ApiError && error.status === 404) onDeleted();
      else setError(errorMessage(error));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <InventoryDialog title="Remove category" busy={busy} onClose={onClose}>
      <div className="space-y-4">
        <p className="break-words">
          Remove <strong>{category.name}</strong>?
        </p>
        <p className="text-sm leading-relaxed text-slate-500">
          Products in this category will become uncategorized. Their stock,
          prices, and history will be kept.
        </p>
        {error && <Notice error>{error}</Notice>}
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onClose}
            className={buttonClass}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={remove}
            className={`${buttonClass} !bg-rose-600 !text-white hover:!bg-rose-700`}
          >
            {busy ? "Removing…" : "Confirm removal"}
          </button>
        </div>
      </div>
    </InventoryDialog>
  );
}
