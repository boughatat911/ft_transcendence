"use client";

import { useState, useEffect, useMemo } from "react";
import PageHead from "@/components/ui/PageHead";
import { CheckCircle2, Package, Clock, Users } from "lucide-react";
import PurchasesVsSalesChart from "@/components/purchases/PurchasesVsSalesChart";
import PurchaseStats from "@/components/purchases/PurchaseStats";
import PurchaseTable from "@/components/purchases/PurchaseTable";
import PurchaseDetailsDialog from "@/components/purchases/PurchaseDetailsDialog";
import TopSuppliers from "@/components/purchases/TopSuppliers";
import SuppliersDialog from "@/components/purchases/SuppliersDialog";
import NewPurchaseDialog from "@/components/purchases/NewPurchaseDialog";
import type { Purchase, TopSupplier, PurchaseStat } from "@/components/purchases/types";

const initialPurchases: Purchase[] = [
  { id: "#PO-0142", supplier: "Atlas Argan Coop", initials: "AC", date: "Sep 12, 2026", items: 3, total: 12480, status: "Pending" },
  { id: "#PO-0141", supplier: "MedTech Import", initials: "MT", date: "Sep 8, 2026", items: 6, total: 9140, status: "Paid" },
  { id: "#PO-0140", supplier: "Textile Souss", initials: "TX", date: "Sep 3, 2026", items: 12, total: 7600, status: "Paid" },
  { id: "#PO-0139", supplier: "BeautyCo Casa", initials: "BC", date: "Aug 28, 2026", items: 8, total: 9000, status: "Partial" },
  { id: "#PO-0138", supplier: "ARM", initials: "AR", date: "Aug 28, 2026", items: 8, total: 9000, status: "Pending" },
  { id: "#PO-0137", supplier: "Leo Messi", initials: "M10", date: "Merch 28, 2026", items: 1, total: 100, status: "Pending" },
  { id: "#PO-0136", supplier: "Cristiano Ronaldo", initials: "CR7", date: "Aug 14, 2024", items: 8, total: 1200, status: "Partial" },
  { id: "#PO-0135", supplier: "Beauty", initials: "B", date: "Sep 28, 2021", items: 6, total: 4250, status: "Paid" },
  { id: "#PO-0134", supplier: "RONALDO", initials: "R9", date: "Aug 28, 2022", items: 5, total: 5000, status: "Partial" },
  { id: "#PO-0133", supplier: "B C", initials: "BC3", date: "Aug 28, 2026", items: 2, total: 3000, status: "Paid" },
];

const initialSuppliers = ["All suppliers", ...new Set(initialPurchases.map((p) => p.supplier))];

const stats: PurchaseStat[] = [
  { title: "Total Purchases", value: 38220, currency: "MAD", tone: "indigo", icon: <Package className="h-4 w-4" />, foot: "This month" },
  { title: "Pending Payments", value: 9450, currency: "MAD", tone: "amber", icon: <Clock className="h-4 w-4" />, foot: "4 suppliers waiting" },
  { title: "Paid This Month", value: 28770, currency: "MAD", tone: "green", icon: <CheckCircle2 className="h-4 w-4" />, foot: "11 purchase orders" },
  { title: "Active Suppliers", value: 14, tone: "sky", icon: <Users className="h-4 w-4" />, foot: "3 added this quarter" },
];

const topSuppliers: TopSupplier[] = [
  { name: "Atlas Argan Coop", pct: 100, value: "48,200" },
  { name: "MedTech Import", pct: 72, value: "34,700" },
  { name: "Textile Souss", pct: 55, value: "26,400" },
  { name: "BeautyCo Casa", pct: 41, value: "19,800" },
  { name: "Packaging Plus", pct: 23, value: "11,100" },
];

export default function PurchasesPage() {
  const [filter, setFilter] = useState("all");
  const [supplier, setSupplier] = useState("All suppliers");
  const [supplierOptions, setSupplierOptions] = useState<string[]>(initialSuppliers);
  const [toast, setToast] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [activePurchase, setActivePurchase] = useState<Purchase | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>(initialPurchases);
  const [isSuppliersOpen, setIsSuppliersOpen] = useState(false);
  const [isNewPurchaseOpen, setIsNewPurchaseOpen] = useState(false);
  const pageSize = 4;

  const filtered = useMemo(() => {
    return purchases.filter(
      (p) =>
        (filter === "all" || p.status.toLowerCase() === filter) &&
        (supplier === "All suppliers" || p.supplier === supplier)
    );
  }, [purchases, filter, supplier]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = useMemo(() => {
    return filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filtered, currentPage]);

  const updatePurchaseStatus = (id: string, status: Purchase["status"]) => {
    setPurchases((prev) =>
      prev.map((purchase) =>
        purchase.id === id
          ? { ...purchase, status }
          : purchase
      )
    );
    setCurrentPage(1);
    setToast(`Purchase marked as ${status}`);
  };

  const handleAddSupplier = (newSup: string) => {
    if (!supplierOptions.includes(newSup)) {
      setSupplierOptions((prev) => [...prev, newSup]);
    }
    setToast(`Added supplier "${newSup}" successfully`);
  };

  const handleAddPurchase = (newPur: Purchase) => {
    setPurchases((prev) => [newPur, ...prev]);
    setToast("New purchase order created successfully");
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div className="space-y-6">
      <PageHead title="Purchases" subtitle="Track supplier orders and outstanding payments.">
        <button
          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          onClick={() => setIsSuppliersOpen(true)}
        >
          Suppliers
        </button>
        <button
          className="cursor-pointer rounded-lg bg-indigo-600 px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700 transition-colors"
          onClick={() => setIsNewPurchaseOpen(true)}
        >
          New purchase
        </button>
      </PageHead>

      {toast && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4" /> {toast}
        </div>
      )}

      <PurchaseStats stats={stats} />

      <PurchaseTable
        purchases={paginated}
        totalPurchases={filtered.length}
        filter={filter}
        onFilterChange={(value) => {
          setFilter(value);
          setCurrentPage(1);
        }}
        supplier={supplier}
        onSupplierChange={(value) => {
          setSupplier(value);
          setCurrentPage(1);
        }}
        suppliers={supplierOptions}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onUpdateStatus={updatePurchaseStatus}
        onViewDetails={setActivePurchase}
      />

      <PurchaseDetailsDialog
        purchase={activePurchase}
        onClose={() => setActivePurchase(null)}
      />

      <SuppliersDialog
        open={isSuppliersOpen}
        onClose={() => setIsSuppliersOpen(false)}
        suppliers={supplierOptions}
        onAddSupplier={handleAddSupplier}
      />

      <NewPurchaseDialog
        open={isNewPurchaseOpen}
        onClose={() => setIsNewPurchaseOpen(false)}
        onAddPurchase={handleAddPurchase}
        suppliers={supplierOptions}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[14px] border border-slate-200 bg-white shadow-card p-5">
          <PurchasesVsSalesChart />
        </div>
        <TopSuppliers suppliers={topSuppliers} />
      </div>
    </div>
  );
}
