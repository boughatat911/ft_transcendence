"use client";

import { useRef, useState } from "react";
import { deleteInventoryProduct } from "@/lib/api/inventory";
import type { Product } from "./types";
import { errorMessage, Notice } from "./ui";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useTranslation } from "@/i18n/TranslationContext";

export default function DeleteProductDialog({
  product,
  onDeleted,
  onClose,
}: {
  product: Product;
  onDeleted: (message: string) => void;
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
      await deleteInventoryProduct(product.id);
      onDeleted(t('inv.productDeleted'));
    } catch (error) {
      setError(errorMessage(error, t('inv.unableToComplete')));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <>
      <ConfirmDialog
        open
        title={t('inv.deleteProductTitle')}
        description={
          <div className="space-y-2">
            <p className="break-words text-slate-900">
              {t('inv.deleteConfirm', { name: product.name })}
            </p>
            <p className="text-slate-500">
              {t('inv.deleteDescription')}
            </p>
            {error && <Notice error>{error}</Notice>}
          </div>
        }
        confirmLabel={t('common.delete')}
        tone="red"
        busy={busy}
        onConfirm={remove}
        onCancel={onClose}
      />
    </>
  );
}
