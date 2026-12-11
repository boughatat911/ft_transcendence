"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import type { Product, StockStatus } from "./types";
import { useTranslation } from "@/i18n/TranslationContext";

export const panelClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6";
export const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-40";
export const primaryClass = `${buttonClass} !border-indigo-600 !bg-indigo-600 !text-white hover:!bg-indigo-700`;
export const inputClass =
  "mt-2 min-h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50";
export const statusKeys: Record<StockStatus, string> = {
  in_stock: "inventory.inStock",
  low_stock: "inventory.lowStock",
  out_of_stock: "inventory.outOfStock",
};
export function stockStatus(product: Product): StockStatus {
  return product.stock_quantity === 0
    ? "out_of_stock"
    : product.stock_quantity <= product.minimum_stock
      ? "low_stock"
      : "in_stock";
}
export function money(amount: string | number, locale = "en-US") {
  return `${Number(amount).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MAD`;
}
export function errorMessage(error: unknown, fallback = "Unable to complete the request. Please try again.") {
  return error instanceof Error ? error.message : fallback;
}
export function Notice({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <div
      role={error ? "alert" : "status"}
      className={`rounded-xl border p-4 text-sm ${error ? "border-amber-200 bg-amber-50 text-amber-900" : "border-emerald-200 bg-emerald-50 text-emerald-900"}`}
    >
      {children}
    </div>
  );
}
export function StockBadge({ product }: { product: Product }) {
  const { t } = useTranslation();
  const status = stockStatus(product);
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${status === "in_stock" ? "bg-emerald-50 text-emerald-700" : status === "low_stock" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}
    >
      {t(statusKeys[status])}
    </span>
  );
}

export function InventoryDialog({
  title,
  children,
  busy,
  onClose,
}: {
  title: string;
  children: ReactNode;
  busy: boolean;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { t } = useTranslation();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
        <h2 id={titleId} className="min-w-0 break-words text-lg font-semibold">
          {title}
        </h2>
        <button
          type="button"
          aria-label={t("common.close")}
          disabled={busy}
          onClick={onClose}
          className={`${buttonClass} shrink-0 !px-3`}
        >
          <X aria-hidden="true" size={18} />
        </button>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>
  );
}
