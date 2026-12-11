"use client";

import { useState } from "react";
import { Users, Plus, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useTranslation } from "@/i18n/TranslationContext";

type Props = {
  open: boolean;
  onClose: () => void;
  suppliers: string[];
  onAddSupplier: (supplierName: string) => void;
};

export default function SuppliersDialog({ open, onClose, suppliers, onAddSupplier }: Props) {
  const { t } = useTranslation();
  const [newSupplierName, setNewSupplierName] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const supplierList = suppliers.filter(s => s !== "All suppliers");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSupplierName.trim();
    if (!trimmed) {
      setError(t("purch.suppliersDialog.validation.empty"));
      return;
    }
    if (trimmed.length < 2) {
      setError(t("purch.suppliersDialog.validation.minLength"));
      return;
    }
    if (trimmed.length > 50) {
      setError(t("purch.suppliersDialog.validation.maxLength"));
      return;
    }
    if (supplierList.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setError(t("purch.suppliersDialog.validation.exists"));
      return;
    }

    onAddSupplier(trimmed);
    setNewSupplierName("");
    setError("");
    setSuccessMsg(t("purch.suppliersDialog.successMsg", { name: trimmed }));
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            {t("purch.suppliersDialog.title")}
          </DialogTitle>
          <DialogDescription>{t("purch.suppliersDialog.description")}</DialogDescription>
        </DialogHeader>

        {successMsg && (
          <div className="rounded-lg bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-1.5 animate-in fade-in">
            <Check className="h-4 w-4" />
            {successMsg}
          </div>
        )}

        <div className="space-y-4 pt-1">
          <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100 bg-slate-50/50 p-2">
            {supplierList.map((sup) => (
              <div key={sup} className="flex items-center justify-between py-2 px-3 text-[13px] text-slate-800 font-medium">
                <span>{sup}</span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-600">{t("purch.suppliersDialog.activeBadge")}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleAdd} className="space-y-2 border-t border-slate-100 pt-3">
            <label className="block text-xs font-semibold text-slate-700">{t("purch.suppliersDialog.addSupplierLabel")}</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSupplierName}
                onChange={(e) => {
                  setNewSupplierName(e.target.value);
                  if (error) setError("");
                }}
                placeholder={t("purch.suppliersDialog.addSupplierPlaceholder")}
                className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
              />
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                {t("purch.suppliersDialog.addBtn")}
              </button>
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
          </form>
        </div>

        <DialogFooter className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg border border-slate-200 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {t("purch.suppliersDialog.closeBtn")}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}