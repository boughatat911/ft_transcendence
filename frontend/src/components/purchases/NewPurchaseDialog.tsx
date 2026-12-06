"use client";

import { useState, useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Purchase } from "./types";

type StockProduct = { id: number; name: string; stock: number };

const productOptionLabel = (p: StockProduct) => `${p.name} (in stock: ${p.stock})`;

type Props = {
  open: boolean;
  onClose: () => void;
  onAddPurchase: (purchase: Purchase) => Promise<string | null>;
  suppliers: string[];
  products: StockProduct[];
};

export default function NewPurchaseDialog({ open, onClose, onAddPurchase, suppliers, products }: Props) {
  const [supplier, setSupplier] = useState(() => {
    const validSuppliers = suppliers.filter(s => s !== "All suppliers");
    return validSuppliers[0] || "";
  });
  const [product, setProduct] = useState("");
  const [items, setItems] = useState("4");
  const [total, setTotal] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [status, setStatus] = useState<"Paid" | "Pending">("Pending");
  const [vatRate, setVatRate] = useState("20");
  const [vatDeductible, setVatDeductible] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("transfer");
  const [dueDate, setDueDate] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"supplier" | "product" | "items" | "total" | "sellingPrice" | "vatDeductible", string>>>({});
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError("");
    const newErrors: Record<string, string> = {};

    const supplierTrimmed = supplier.trim();
    if (supplierTrimmed.length === 0) {
      newErrors.supplier = "Supplier name is required.";
    } else if (supplierTrimmed.length > 150) {
      newErrors.supplier = "Supplier name must be at most 150 characters.";
    }

    const productTrimmed = product.trim().replace(/\s+/g, " ");
    const chosenProduct = products.find(
      (p) => productOptionLabel(p) === productTrimmed || p.name.toLowerCase() === productTrimmed.toLowerCase(),
    );
    if (!chosenProduct) {
      if (productTrimmed.length === 0) {
        newErrors.product = "Choose a product or type a new product name.";
      } else if (productTrimmed.length < 2) {
        newErrors.product = "Product name must be at least 2 characters.";
      } else if (productTrimmed.length > 100) {
        newErrors.product = "Product name must be at most 100 characters.";
      } else if (!/^[A-Za-z0-9 ]+$/.test(productTrimmed)) {
        newErrors.product = "New product names can only use letters, numbers and spaces.";
      }
    }

    // A new product needs a selling price (VAT included), otherwise the Caisse would sell it at 0 MAD.
    const numSellingPrice = Number(sellingPrice);
    if (!chosenProduct) {
      if (sellingPrice.trim() === "" || !Number.isFinite(numSellingPrice)) {
        newErrors.sellingPrice = "Selling price is required for a new product.";
      } else if (numSellingPrice < 0.01) {
        newErrors.sellingPrice = "Selling price must be at least 0.01 MAD.";
      } else if (numSellingPrice > 99999999.99) {
        newErrors.sellingPrice = "Selling price is too large.";
      }
    }

    const numItems = Number(items);
    if (!Number.isInteger(numItems)) {
      newErrors.items = "Items count must be a whole number.";
    } else if (numItems < 1) {
      newErrors.items = "Items count must be at least 1.";
    } else if (numItems > 10000) {
      newErrors.items = "Items count is too large.";
    }

    const numTotal = Number(total);
    if (!Number.isFinite(numTotal)) {
      newErrors.total = "Total purchase cost must be a valid number.";
    } else if (numTotal < 0.01) {
      newErrors.total = "Total purchase cost must be at least 0.01 MAD.";
    } else if (numTotal > 999999999999.99) {
      newErrors.total = "Total purchase cost is too large.";
    }

    if (vatRate !== "0" && vatDeductible === "") {
      newErrors.vatDeductible = "Say if you can recover this VAT.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const initials = supplierTrimmed.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
      const newPurchase: Purchase = {
        id: `#PO-${Math.floor(1000 + Math.random() * 9000)}`,
        supplier: supplierTrimmed,
        product: chosenProduct ? chosenProduct.name : productTrimmed,
        productId: chosenProduct?.id,
        sellingPrice: chosenProduct ? undefined : Math.round(numSellingPrice * 100) / 100,
        initials,
        date: "Today",
        items: numItems,
        total: numTotal,
        status,
        vatRate: Number(vatRate),
        vatDeductible: vatRate !== "0" ? vatDeductible === "yes" : undefined,
        paymentMethod,
        dueDate: status === "Pending" && dueDate !== "" ? dueDate : undefined,
      };

      setSubmitting(true);
      const error = await onAddPurchase(newPurchase);
      setSubmitting(false);
      if (error) {
        setSubmitError(error);
      } else {
        setSuccess(true);
      }
    }
  };

  const handleClose = () => {
    setSupplier(supplierList[0] || "");
    setProduct("");
    setItems("4");
    setTotal("");
    setSellingPrice("");
    setStatus("Pending");
    setVatRate("20");
    setVatDeductible("");
    setPaymentMethod("transfer");
    setDueDate("");
    setErrors({});
    setSubmitError("");
    setSuccess(false);
    onClose();
  };

  const supplierList = suppliers.filter(s => s !== "All suppliers");

  // Same cost formula as the backend (getUnitCost): VAT leaves the cost when it can be recovered.
  const margin = (() => {
    const numItems = Number(items);
    const numTotal = Number(total);
    const price = Number(sellingPrice);
    if (!(numItems >= 1 && numTotal > 0 && price > 0)) return null;
    const rate = Number(vatRate);
    const unitCost = (vatDeductible === "no" ? numTotal : (numTotal * 100) / (100 + rate)) / numItems;
    const priceExclVat = (price * 100) / (100 + rate);
    const perUnit = priceExclVat - unitCost;
    return { unitCost, perUnit, percent: (perUnit / priceExclVat) * 100 };
  })();

  const typedProduct = product.trim().replace(/\s+/g, " ").toLowerCase();
  const isNewProduct = typedProduct.length > 0 && !products.some((p) => productOptionLabel(p).toLowerCase() === typedProduct || p.name.toLowerCase() === typedProduct);

  useEffect(() => {
    if (!supplier && supplierList.length > 0) {
      setSupplier(supplierList[0]);
    }
  }, [supplierList, supplier, setSupplier]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>New Purchase Order</DialogTitle>
          <DialogDescription>Create a new purchase order for a supplier.</DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-6 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="text-[15px] font-semibold text-slate-900">Purchase Order Created</h4>
            <p className="text-[13px] text-slate-500">The purchase order has been successfully logged.</p>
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
              <label className="mb-1 block text-xs font-semibold text-slate-700">Supplier</label>
              <select
                value={supplier}
                onChange={(e) => {
                  setSupplier(e.target.value);
                  if (errors.supplier) setErrors(p => ({ ...p, supplier: "" }));
                }}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
              >
                {supplierList.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.supplier && <p className="mt-1 text-xs text-red-600">{errors.supplier}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Product</label>
              <input
                list="purchase-product-options"
                value={product}
                maxLength={100}
                onChange={(e) => {
                  setProduct(e.target.value);
                  if (errors.product) setErrors(p => ({ ...p, product: "" }));
                }}
                placeholder="Choose a product or type a new one..."
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
              />
              <datalist id="purchase-product-options">
                {products.map((p) => (
                  <option key={p.id} value={productOptionLabel(p)} />
                ))}
              </datalist>
              {isNewProduct && (
                <p className="mt-1 text-xs text-slate-500">
                  New product: it will be added to Inventory with {Number(items) > 0 ? items : "the"} items in stock.
                </p>
              )}
              {errors.product && <p className="mt-1 text-xs text-red-600">{errors.product}</p>}
            </div>

            {isNewProduct && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Selling price per unit (MAD, VAT included)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={sellingPrice}
                  onChange={(e) => {
                    setSellingPrice(e.target.value);
                    if (errors.sellingPrice) setErrors(p => ({ ...p, sellingPrice: "" }));
                  }}
                  placeholder="Price charged in the Caisse"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                />
                {margin && (
                  <p className={`mt-1 text-xs ${margin.perUnit < 0 ? "text-amber-700" : "text-slate-500"}`}>
                    Cost {margin.unitCost.toFixed(2)} MAD/unit (excl. VAT) ·{" "}
                    {margin.perUnit < 0
                      ? `Below cost: you lose ${(-margin.perUnit).toFixed(2)} MAD per unit`
                      : `Margin ${margin.perUnit.toFixed(2)} MAD/unit (${margin.percent.toFixed(0)}%)`}
                  </p>
                )}
                {errors.sellingPrice && <p className="mt-1 text-xs text-red-600">{errors.sellingPrice}</p>}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Number of Items</label>
                <input
                  type="number"
                  min="1"
                  value={items}
                  onChange={(e) => {
                    setItems(e.target.value);
                    if (errors.items) setErrors(p => ({ ...p, items: "" }));
                  }}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                />
                {errors.items && <p className="mt-1 text-xs text-red-600">{errors.items}</p>}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Total purchase cost (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  value={total}
                  onChange={(e) => {
                    setTotal(e.target.value);
                    if (errors.total) setErrors(p => ({ ...p, total: "" }));
                  }}
                  placeholder="All items, VAT incl."
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                />
                {errors.total && <p className="mt-1 text-xs text-red-600">{errors.total}</p>}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Payment Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "Paid" | "Pending")}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">VAT rate (included in cost)</label>
                <select
                  value={vatRate}
                  onChange={(e) => setVatRate(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                >
                  <option value="20">20%</option>
                  <option value="14">14%</option>
                  <option value="10">10%</option>
                  <option value="7">7%</option>
                  <option value="0">0% (no VAT)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {status === "Paid" ? "Paid by" : "Will be paid by"}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                >
                  <option value="transfer">Bank transfer</option>
                  <option value="check">Check</option>
                  <option value="card">Card</option>
                  <option value="cash">Cash</option>
                </select>
              </div>
            </div>

            {vatRate !== "0" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Can you recover this VAT?</label>
                <select
                  value={vatDeductible}
                  onChange={(e) => {
                    setVatDeductible(e.target.value);
                    if (errors.vatDeductible) setErrors(p => ({ ...p, vatDeductible: "" }));
                  }}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                >
                  <option value="">Choose...</option>
                  <option value="yes">Yes (recoverable)</option>
                  <option value="no">No (part of the cost)</option>
                </select>
                {errors.vatDeductible && <p className="mt-1 text-xs text-red-600">{errors.vatDeductible}</p>}
              </div>
            )}

            {status === "Pending" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Due date (optional)</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                />
              </div>
            )}

            {submitError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{submitError}</p>
            )}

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
                disabled={submitting}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Creating..." : "Create purchase"}
              </button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
