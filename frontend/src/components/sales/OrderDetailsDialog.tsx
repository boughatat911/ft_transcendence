"use client";

import { useState } from "react";
import { Receipt, Printer, RotateCcw, Loader2 } from "lucide-react";
import EmployeeAvatar from "./EmployeeAvatar";
import StatusBadge from "./StatusBadge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Order } from "./types";
import { getApiBase, authFetch } from "@/utils/api";
import printReceipt from "./printReceipt";
import { useTranslation, useLocale } from "@/i18n/TranslationContext";
import { translateCustomer, translatePayment } from "@/i18n/display";

type Props = {
  order: Order | null;
  onClose: () => void;
  onRefund?: (orderId: string) => void;
};


export default function OrderDetailsDialog({ order, onClose, onRefund }: Props) {
  const { t } = useTranslation();
  const locale = useLocale();
  const localeMap: Record<string, string> = { en: 'en-US', fr: 'fr-FR', es: 'es-ES' };
  const intlLocale = localeMap[locale] || 'en-US';
  const [printing, setPrinting] = useState(false);

  const handlePrint = async () => {
    if (!order) return;
    setPrinting(true);
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/sales/${encodeURIComponent(order.id)}`);
      if (res.ok) {
        const details = await res.json();
        printReceipt({ ...order, ...details }, t);
      } else {
        printReceipt(order, t);
      }
    } catch {
      printReceipt(order, t);
    } finally {
      setPrinting(false);
    }
  };

  return (
    <Dialog open={!!order} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        {order && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-indigo-600" />
                <DialogTitle>{t("caisseSales.order")} {order.id}</DialogTitle>
              </div>
              <DialogDescription>
                {t("sales.transactionRecordedBy", { name: order.employee.name, date: new Date(order.date).toLocaleString(intlLocale) })}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-[13px] py-1">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("caisseSales.customerLabel")}</span>
                <span className="font-semibold text-slate-800">{translateCustomer(order.customer, t)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("caisseSales.dateTimeLabel")}</span>
                <span className="text-slate-700">{new Date(order.date).toLocaleString(intlLocale)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("caisseSales.cashierStaffLabel")}</span>
                <div className="flex items-center gap-1.5">
                  <EmployeeAvatar name={order.employee.name} color={order.employee.color} profilePicture={order.employee.profilePicture} />
                  <span className="font-medium text-slate-800">{order.employee.name}</span>
                </div>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("caisseSales.paymentMethodLabel")}</span>
                <StatusBadge status="neutral" label={translatePayment(order.payment, t)} showDot={false} />
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">{t("caisseSales.paymentStatusLabel")}</span>
                <StatusBadge status={order.status} />
              </div>
              <div className="flex justify-between py-2 text-[15px] font-bold">
                <span className="text-slate-900">{t("caisseSales.totalAmountLabel")}</span>
                <span className={order.total < 0 ? "text-red-600" : "text-indigo-600"}>
                  {order.total < 0
                    ? `−${Math.abs(order.total)} ${order.currency ?? "MAD"}`
                    : `${order.total.toLocaleString(intlLocale)} ${order.currency ?? "MAD"}`}
                </span>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              {order.status !== "refunded" && onRefund && (
                <button
                  type="button"
                  onClick={() => onRefund(order.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 py-2 text-[13px] font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t("sales.refund")}
                </button>
              )}
              <button
                type="button"
                disabled={printing}
                onClick={handlePrint}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
              >
                {printing ? <Loader2 className="h-4 w-4 text-slate-500 animate-spin" /> : <Printer className="h-4 w-4 text-slate-500" />}
                {printing ? t("common.loading") : t("sales.printReceipt")}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg bg-indigo-600 py-2 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 cursor-pointer"
              >
                {t("caisseSales.done")}
              </button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
