"use client";

import { useRef, useState } from "react";
import { deleteInventoryProduct } from "@/lib/api/inventory";
import type { Product } from "./types";
import { buttonClass, errorMessage, InventoryDialog, Notice } from "./ui";

export default function DeleteProductDialog({
  product,
  onDeleted,
  onClose,
}: {
  product: Product;
  onDeleted: (message: string) => void;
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
      await deleteInventoryProduct(product.id);
      onDeleted("Product deleted.");
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <InventoryDialog title="Delete product" busy={busy} onClose={onClose}>
      <div className="space-y-4">
        <p className="break-words">
          Delete <strong>{product.name}</strong>?
        </p>
        <p className="text-sm leading-relaxed text-slate-500">
          This removes the product and its stock movement history. Products
          referenced by sales or purchases cannot be deleted.
        </p>
        {error && <Notice error>{error}</Notice>}
        <div className="flex flex-wrap justify-end gap-2">
          <button
            autoFocus
            type="button"
            disabled={busy}
            className={buttonClass}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            className={`${buttonClass} !bg-rose-600 !text-white hover:!bg-rose-700`}
            onClick={remove}
          >
            {busy ? "Deleting…" : "Confirm deletion"}
          </button>
        </div>
      </div>
    </InventoryDialog>
  );
}
