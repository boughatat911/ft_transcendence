"use client";

import { useRef, useState } from "react";
import { deleteInventoryProduct } from "@/lib/api/inventory";
import type { Product } from "./types";
import { errorMessage, Notice } from "./ui";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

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
    <>
      <ConfirmDialog
        open
        title="Delete product"
        description={
          <div className="space-y-2">
            <p className="break-words text-slate-900">
              Delete <strong>{product.name}</strong>?
            </p>
            <p className="text-slate-500">
              This removes the product and its stock movement history. Products
              referenced by sales or purchases cannot be deleted.
            </p>
            {error && <Notice error>{error}</Notice>}
          </div>
        }
        confirmLabel="Delete"
        tone="red"
        busy={busy}
        onConfirm={remove}
        onCancel={onClose}
      />
    </>
  );
}
