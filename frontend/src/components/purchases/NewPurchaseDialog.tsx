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
import type { Purchase } from "./types";
import { useTranslation } from "@/i18n/TranslationContext";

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
  const { t } = useTranslation();
  const [supplier, setSupplier] = useState("");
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
      newErrors.supplier = t("purch.newPurchaseDialog.validation.supplierRequired");
    } else if (supplierTrimmed.length > 150) {
      newErrors.supplier = t("purch.newPurchaseDialog.validation.supplierMaxLength");
    }

    const productTrimmed = product.trim().replace(/\s+/g, " ");
    const chosenProduct = products.find(
      (p) => productOptionLabel(p) === productTrimmed || p.name.toLowerCase() === productTrimmed.toLowerCase(),
    );
    if (!chosenProduct) {
      if (productTrimmed.length === 0) {
        newErrors.product = t("purch.newPurchaseDialog.validation.productRequired");
      } else if (productTrimmed.length < 2) {
        newErrors.product = t("purch.newPurchaseDialog.validation.productMinLength");
      } else if (productTrimmed.length > 100) {
        newErrors.product = t("purch.newPurchaseDialog.validation.productMaxLength");
      } else if (!/^[A-Za-z0-9 ]+$/.test(productTrimmed)) {
        newErrors.product = t("purch.newPurchaseDialog.validation.productInvalidChars");
      }
    }

    // A new product needs a selling price (VAT included), otherwise the Caisse would sell it at 0 MAD.
    const numSellingPrice = Number(sellingPrice);
    if (!chosenProduct) {
      if (sellingPrice.trim() === "" || !Number.isFinite(numSellingPrice)) {
        newErrors.sellingPrice = t("purch.newPurchaseDialog.validation.sellingPriceRequired");
      } else if (numSellingPrice < 0.01) {
        newErrors.sellingPrice = t("purch.newPurchaseDialog.validation.sellingPriceMin");
      } else if (numSellingPrice > 99999999.99) {
        newErrors.sellingPrice = t("purch.newPurchaseDialog.validation.sellingPriceMax");
      }
    }

    const numItems = Number(items);
    if (!Number.isInteger(numItems)) {
      newErrors.items = t("purch.newPurchaseDialog.validation.itemsInteger");
    } else if (numItems < 1) {
      newErrors.items = t("purch.newPurchaseDialog.validation.itemsMin");
    } else if (numItems > 10000) {
      newErrors.items = t("purch.newPurchaseDialog.validation.itemsMax");
    }

    const numTotal = Number(total);
    if (!Number.isFinite(numTotal)) {
      newErrors.total = t("purch.newPurchaseDialog.validation.totalValid");
    } else if (numTotal < 0.01) {
      newErrors.total = t("purch.newPurchaseDialog.validation.totalMin");
    } else if (numTotal > 9_999_999_999.99) {
      newErrors.total = t("purch.newPurchaseDialog.validation.totalMax");
    }

    if (vatRate !== "0" && vatDeductible === "") {
      newErrors.vatDeductible = t("purch.newPurchaseDialog.validation.vatDeductibleRequired");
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
    setSupplier("");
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

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("purch.newPurchaseDialog.title")}</DialogTitle>
          <DialogDescription>{t("purch.newPurchaseDialog.description")}</DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-6 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="text-[15px] font-semibold text-slate-900">{t("purch.newPurchaseDialog.successTitle")}</h4>
            <p className="text-[13px] text-slate-500">{t("purch.newPurchaseDialog.successDescription")}</p>
            <DialogFooter>
              <button
                type="button"
                onClick={handleClose}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700"
              >
                {t("purch.newPurchaseDialog.doneBtn")}
              </button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.supplierLabel")}</label>
              <select
                value={supplier}
                onChange={(e) => {
                  setSupplier(e.target.value);
                  if (errors.supplier) setErrors(p => ({ ...p, supplier: "" }));
                }}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
              >
                <option value="">{t("purch.newPurchaseDialog.supplierChoose")}</option>
                {supplierList.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.supplier && <p className="mt-1 text-xs text-red-600">{errors.supplier}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.productLabel")}</label>
              <input
                list="purchase-product-options"
                value={product}
                maxLength={100}
                onChange={(e) => {
                  setProduct(e.target.value);
                  if (errors.product) setErrors(p => ({ ...p, product: "" }));
                }}
                placeholder={t("purch.newPurchaseDialog.productPlaceholder")}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
              />
              <datalist id="purchase-product-options">
                {products.map((p) => (
                  <option key={p.id} value={productOptionLabel(p)} />
                ))}
              </datalist>
              {isNewProduct && (
                <p className="mt-1 text-xs text-slate-500">
                  {t("purch.newPurchaseDialog.newProductInfo", { items: Number(items) > 0 ? items : "1" })}
                </p>
              )}
              {errors.product && <p className="mt-1 text-xs text-red-600">{errors.product}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.vatRateLabel")}</label>
                <select
                  value={vatRate}
                  onChange={(e) => setVatRate(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                >
                  <option value="20">{t("purch.newPurchaseDialog.vatRateOptions.20")}</option>
                  <option value="14">{t("purch.newPurchaseDialog.vatRateOptions.14")}</option>
                  <option value="10">{t("purch.newPurchaseDialog.vatRateOptions.10")}</option>
                  <option value="7">{t("purch.newPurchaseDialog.vatRateOptions.7")}</option>
                  <option value="0">{t("purch.newPurchaseDialog.vatRateOptions.0")}</option>
                </select>
              </div>

              {vatRate !== "0" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.vatRecoverableLabel")}</label>
                  <select
                    value={vatDeductible}
                    onChange={(e) => {
                      setVatDeductible(e.target.value);
                      if (errors.vatDeductible) setErrors(p => ({ ...p, vatDeductible: "" }));
                    }}
                    className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                  >
                    <option value="">{t("purch.newPurchaseDialog.vatRecoverableChoose")}</option>
                    <option value="yes">{t("purch.newPurchaseDialog.vatRecoverableYes")}</option>
                    <option value="no">{t("purch.newPurchaseDialog.vatRecoverableNo")}</option>
                  </select>
                  {errors.vatDeductible && <p className="mt-1 text-xs text-red-600">{errors.vatDeductible}</p>}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.totalCostLabel")}</label>
                <input
                  type="number"
                  step="0.01"
                  value={total}
                  onChange={(e) => {
                    setTotal(e.target.value);
                    if (errors.total) setErrors(p => ({ ...p, total: "" }));
                  }}
                  placeholder={t("purch.newPurchaseDialog.totalCostPlaceholder")}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                />
                {errors.total && <p className="mt-1 text-xs text-red-600">{errors.total}</p>}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.itemsLabel")}</label>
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
            </div>

            {isNewProduct && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.sellingPriceLabel")}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={sellingPrice}
                  onChange={(e) => {
                    setSellingPrice(e.target.value);
                    if (errors.sellingPrice) setErrors(p => ({ ...p, sellingPrice: "" }));
                  }}
                  placeholder={t("purch.newPurchaseDialog.sellingPricePlaceholder")}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                />
                {margin && (
                  <p className={`mt-1 text-xs ${margin.perUnit < 0 ? "text-amber-700" : "text-slate-500"}`}>
                    {t("purch.newPurchaseDialog.marginInfo", { unitCost: margin.unitCost.toFixed(2) })}
                    {margin.perUnit < 0
                      ? t("purch.newPurchaseDialog.marginBelowCost", { amount: (-margin.perUnit).toFixed(2) })
                      : t("purch.newPurchaseDialog.marginProfitable", { amount: margin.perUnit.toFixed(2), percent: margin.percent.toFixed(0) })}
                  </p>
                )}
                {errors.sellingPrice && <p className="mt-1 text-xs text-red-600">{errors.sellingPrice}</p>}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.paymentStatusLabel")}</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "Paid" | "Pending")}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                >
                  <option value="Pending">{t("purch.newPurchaseDialog.paymentStatusPending")}</option>
                  <option value="Paid">{t("purch.newPurchaseDialog.paymentStatusPaid")}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {status === "Paid" ? t("purch.newPurchaseDialog.paidByLabel") : t("purch.newPurchaseDialog.willBePaidByLabel")}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 outline-none focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50"
                >
                  <option value="transfer">{t("purch.newPurchaseDialog.paymentMethodTransfer")}</option>
                  <option value="check">{t("purch.newPurchaseDialog.paymentMethodCheck")}</option>
                  <option value="card">{t("purch.newPurchaseDialog.paymentMethodCard")}</option>
                  <option value="cash">{t("purch.newPurchaseDialog.paymentMethodCash")}</option>
                </select>
              </div>
            </div>

            {status === "Pending" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">{t("purch.newPurchaseDialog.dueDateLabel")}</label>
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
                {t("purch.newPurchaseDialog.cancelBtn")}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? t("purch.newPurchaseDialog.creatingBtn") : t("purch.newPurchaseDialog.createBtn")}
              </button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
