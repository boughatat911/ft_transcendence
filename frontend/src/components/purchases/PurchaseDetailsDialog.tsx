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

type Props = {
  purchase: Purchase | null;
  onClose: () => void;
};

export default function PurchaseDetailsDialog({ purchase, onClose }: Props) {
  return (
    <Dialog open={!!purchase} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        {purchase && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-indigo-600" />
                <DialogTitle>Purchase {purchase.id}</DialogTitle>
              </div>
              <DialogDescription>
                Supplier order recorded on {purchase.date}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-[13px] py-1">
              {purchase.product && (
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Product</span>
                  <span className="font-semibold text-slate-800">{purchase.product}</span>
                </div>
              )}
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Supplier</span>
                <span className="font-semibold text-slate-800">{purchase.supplier}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Date</span>
                <span className="text-slate-700">{purchase.date}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Items</span>
                <span className="text-slate-700">{purchase.items}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Total cost</span>
                <span className="font-semibold text-slate-800">
                  {purchase.total.toLocaleString()} MAD
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Payment status</span>
                <StatusBadge status={purchase.status} />
              </div>
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg bg-indigo-600 py-2 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 cursor-pointer"
              >
                Done
              </button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
