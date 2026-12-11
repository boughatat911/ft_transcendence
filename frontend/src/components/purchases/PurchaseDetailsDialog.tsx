"use client";

import { Receipt } from "lucide-react";
import StatusBadge from "@/components/sales/StatusBadge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Purchase } from "./types";
import { useTranslation } from "@/i18n/TranslationContext";

type Props = {
  purchase: Purchase | null;
  onClose: () => void;
};

export default function PurchaseDetailsDialog({ purchase, onClose }: Props) {
  const { t } = useTranslation();
  return (
    <Dialog open={!!purchase} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        {purchase && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-indigo-600" />
                <DialogTitle>{t("purch.purchaseDetailsDialog.title", { id: purchase.id })}</DialogTitle>
              </div>
              <DialogDescription>{t("purch.purchaseDetailsDialog.description", { date: purchase.date })}</DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-[13px] py-1">
              {purchase.product && (
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">{t("purch.purchaseDetailsDialog.productLabel")}</span>
                  <span className="font-semibold text-slate-800">{purchase.product}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("purch.purchaseDetailsDialog.supplierLabel")}</span>
                <span className="font-semibold text-slate-800">{purchase.supplier}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("purch.purchaseDetailsDialog.dateLabel")}</span>
                <span className="text-slate-700">{purchase.date}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("purch.purchaseDetailsDialog.itemsLabel")}</span>
                <span className="text-slate-700">{purchase.items}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("purch.purchaseDetailsDialog.totalCostLabel")}</span>
                <span className="font-semibold text-slate-800">
                  {t("purch.purchaseDetailsDialog.totalCostValue", { total: purchase.total.toLocaleString() })}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("purch.purchaseDetailsDialog.paymentStatusLabel")}</span>
                <StatusBadge status={purchase.status} />
              </div>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg bg-indigo-600 py-2 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 cursor-pointer"
              >
                {t("purch.purchaseDetailsDialog.doneBtn")}
              </button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
