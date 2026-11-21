"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Order } from "./types";

import { AvatarColor } from "./EmployeeAvatar";

type Props = {
  open: boolean;
  onClose: () => void;
  onAddOrder: (order: Order) => void;
  employees?: string[];
  paymentMethods?: string[];
};

const defaultEmployees = ["Sara B.", "Youssef K.", "Imane R."];
const defaultPaymentMethods = ["Cash", "Card", "Transfer"];

const avatarColors: AvatarColor[] = ["green", "sky", "amber", "indigo"];

export default function NewSaleDialog({
  open,
  onClose,
  onAddOrder,
  employees = defaultEmployees,
  paymentMethods = defaultPaymentMethods,
}: Props) {
  const [customer, setCustomer] = useState("");
  const [total, setTotal] = useState("");
  const [payment, setPayment] = useState(paymentMethods[0] || "Cash");
  const [employee, setEmployee] = useState(employees[0] || "Sara B.");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    const trimmedCustomer = customer.trim();
    if (!trimmedCustomer) {
      newErrors.customer = "Customer name is required.";
    } else if (trimmedCustomer.length < 2) {
      newErrors.customer = "Customer name must be at least 2 characters.";
    }

    const numTotal = parseFloat(total);
    if (!total || isNaN(numTotal)) {
      newErrors.total = "Total amount is required and must be a valid number.";
    } else if (numTotal <= 0) {
      newErrors.total = "Total amount must be greater than 0.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      // Dynamic color assignment based on employee string hash
      const hash = employee.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const color = avatarColors[hash % avatarColors.length];

      const newOrder: Order = {
        id: `#SF${Math.floor(1000 + Math.random() * 9000)}`,
        customer: trimmedCustomer,
        date: "Just now",
        employee: {
          name: employee,
          initials: employee
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2),
          color,
        },
        payment,
        total: numTotal,
        status: "paid",
        currency: "MAD",
      };

      onAddOrder(newOrder);
      setSuccess(true);
    }
  };

  const handleClose = () => {
    setCustomer("");
    setTotal("");
    setPayment(paymentMethods[0] || "Cash");
    setEmployee(employees[0] || "Sara B.");
    setErrors({});
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>New Sale Order</DialogTitle>
          <DialogDescription>Record a new transaction and add it to the ledger.</DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-6 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="text-[15px] font-semibold text-slate-900">Sale Recorded Successfully</h4>
            <p className="text-[13px] text-slate-500">The transaction has been added to sales records.</p>
            <DialogFooter>
              <button
                type="button"
                onClick={handleClose}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700"
              >
                Done
              </button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Customer Name</label>
              <input
                type="text"
                value={customer}
                onChange={(e) => {
                  setCustomer(e.target.value);
                  if (errors.customer) setErrors((p) => ({ ...p, customer: "" }));
                }}
                placeholder="e.g. Leila Alaoui"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                maxLength={60}
              />
              {errors.customer && <p className="mt-1 text-xs text-red-600">{errors.customer}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Total Amount (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={total}
                  onChange={(e) => {
                    setTotal(e.target.value);
                    if (errors.total) setErrors((p) => ({ ...p, total: "" }));
                  }}
                  placeholder="e.g. 450"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                />
                {errors.total && <p className="mt-1 text-xs text-red-600">{errors.total}</p>}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Payment Method</label>
                <select
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                >
                  {paymentMethods.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Employee / Cashier</label>
              <select
                value={employee}
                onChange={(e) => setEmployee(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
              >
                {employees.map((emp) => (
                  <option key={emp} value={emp}>{emp}</option>
                ))}

              </select>
            </div>

            <DialogFooter className="pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700 cursor-pointer"
              >
                Create sale
              </button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
