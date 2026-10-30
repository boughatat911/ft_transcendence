"use client";

import { useState, useEffect } from "react";
import PageHead from "@/components/ui/PageHead";
import StatisticCard from "@/components/sales/StatisticCard";
import FilterTabs from "@/components/sales/FilterTabs";
import StatusBadge from "@/components/sales/StatusBadge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Package, Clock, CheckCircle2, Users, Receipt, ChevronLeft, ChevronRight } from "lucide-react";

type Purchase = {
  id: string;
  supplier: string;
  initials: string;
  date: string;
  items: number;
  total: number;
  status: string;
};

const initialPurchases: Purchase[] = [
  { id: "#PO-0142", supplier: "Atlas Argan Coop", initials: "AC", date: "Sep 12, 2026", items: 3, total: 12480, status: "Pending" },
  { id: "#PO-0141", supplier: "MedTech Import", initials: "MT", date: "Sep 8, 2026", items: 6, total: 9140, status: "Paid" },
  { id: "#PO-0140", supplier: "Textile Souss", initials: "TX", date: "Sep 3, 2026", items: 12, total: 7600, status: "Paid" },
  { id: "#PO-0139", supplier: "BeautyCo Casa", initials: "BC", date: "Aug 28, 2026", items: 8, total: 9000, status: "Partial" },
];

const suppliers = ["All suppliers", "Atlas Argan Coop", "MedTech Import"];

const stats = [
  { title: "Total Purchases", value: 38220, currency: "MAD", tone: "indigo" as const, icon: <Package className="h-4 w-4" />, foot: "This month" },
  { title: "Pending Payments", value: 9450, currency: "MAD", tone: "amber" as const, icon: <Clock className="h-4 w-4" />, foot: "4 suppliers waiting" },
  { title: "Paid This Month", value: 28770, currency: "MAD", tone: "green" as const, icon: <CheckCircle2 className="h-4 w-4" />, foot: "11 purchase orders" },
  { title: "Active Suppliers", value: 14, tone: "sky" as const, icon: <Users className="h-4 w-4" />, foot: "3 added this quarter" },
];

const topSuppliers = [
  { name: "Atlas Argan Coop", pct: 100, value: "48,200" },
  { name: "MedTech Import", pct: 72, value: "34,700" },
  { name: "Textile Souss", pct: 55, value: "26,400" },
  { name: "BeautyCo Casa", pct: 41, value: "19,800" },
  { name: "Packaging Plus", pct: 23, value: "11,100" },
];

export default function PurchasesPage() {
  const [filter, setFilter] = useState("all");
  const [supplier, setSupplier] = useState("All suppliers");
  const [toast, setToast] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [activePurchase, setActivePurchase] = useState<Purchase | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>(initialPurchases);
  const pageSize = 3;
  const tabs = ["all", "paid", "pending"];

  const filtered = purchases.filter(
    (p) =>
      (filter === "all" || p.status.toLowerCase() === filter) &&
      (supplier === "All suppliers" || p.supplier === supplier)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const markPaid = (id: string) => {
    setPurchases((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        if (p.status === "Paid") return { ...p, status: "Pending" };
        return { ...p, status: "Paid" };
      })
    );
    setToast("Updated payment status");
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div className="space-y-6">
      <PageHead title="Purchases" subtitle="Track supplier orders and outstanding payments.">
        <button className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-700" onClick={() => setToast("Suppliers list opened")}>Suppliers</button>
        <button className="rounded-lg bg-indigo-600 px-3.5 py-2 text-[13px] font-semibold text-white" onClick={() => setToast("New purchase form opened")}>New purchase</button>
      </PageHead>
      {toast && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4" /> {toast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <StatisticCard key={s.title} title={s.title} value={s.value} currency={s.currency} tone={s.tone} icon={s.icon} foot={s.foot} />
        ))}
      </div>

      <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-[14.5px] font-semibold text-slate-900">Purchase History</h3>
            <p className="mt-0.5 text-xs text-slate-500">All supplier orders</p>
          </div>
          <div className="flex items-center gap-3">
            <select value={supplier} onChange={(e) => setSupplier(e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13px]">
              {suppliers.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <FilterTabs tabs={tabs} activeTab={filter} onChange={(v) => { setFilter(v); setCurrentPage(1); }} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Purchase ID</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Supplier</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Date</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Items</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Total cost</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Payment status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold text-indigo-600">{p.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-700">{p.initials}</div>
                      {p.supplier}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{p.date}</td>
                  <td className="px-4 py-3 text-right">{p.items}</td>
                  <td className="px-4 py-3 text-right font-medium">{p.total.toLocaleString()}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {p.status === "Paid" ? (
                        <button
                          type="button"
                          onClick={() => markPaid(p.id)}
                          className="cursor-pointer rounded-md bg-amber-50 px-2 py-1 text-[11.5px] font-semibold text-amber-600"
                        >
                          Unmark paid
                        </button>
                      ) : p.status === "Pending" || p.status === "Partial" ? (
                        <button
                          type="button"
                          onClick={() => markPaid(p.id)}
                          className="cursor-pointer rounded-md bg-indigo-50 px-2 py-1 text-[11.5px] font-semibold text-indigo-600"
                        >
                          Mark paid
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setActivePurchase(p)}
                        className="cursor-pointer rounded-md border border-slate-200 px-2 py-1 text-[11.5px] text-slate-600 hover:text-slate-800"
                        title="View details"
                      >
                        <Receipt className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pager */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-[18px] py-3 text-[12.5px] text-slate-500">
          <span>
            {filtered.length > 0 ? (
              <>
                Showing {((currentPage - 1) * pageSize + 1).toLocaleString()}–{Math.min(currentPage * pageSize, filtered.length).toLocaleString()} of {filtered.length.toLocaleString()} purchase orders
              </>
            ) : (
              "Showing 0 purchase orders"
            )}
          </span>

          <div className="flex items-center gap-1">
            <button type="button" disabled={currentPage <= 1} onClick={() => setCurrentPage(currentPage - 1)}
              className="flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button key={1} type="button" onClick={() => setCurrentPage(1)}
              className={`flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border text-[12.5px] font-semibold cursor-pointer transition-colors ${
                currentPage === 1
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
              }`}
            >
              1
            </button>
            {totalPages > 1 && (
              <button
                key={2}
                type="button"
                onClick={() => setCurrentPage(2)}
                className={`flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border text-[12.5px] font-semibold cursor-pointer transition-colors ${
                  currentPage === 2
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
                }`}
              >
                2
              </button>
            )}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>


      <Dialog open={!!activePurchase} onOpenChange={(open) => !open && setActivePurchase(null)}>
        <DialogContent className="max-w-md">
          {activePurchase && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-indigo-600" />
                  <DialogTitle>Purchase {activePurchase.id}</DialogTitle>
                </div>
                <DialogDescription>
                  Supplier order recorded on {activePurchase.date}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 text-[13px] py-1">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Supplier</span>
                  <span className="font-semibold text-slate-800">{activePurchase.supplier}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Date</span>
                  <span className="text-slate-700">{activePurchase.date}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Items</span>
                  <span className="text-slate-700">{activePurchase.items}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Total cost</span>
                  <span className="font-semibold text-slate-800">
                    {activePurchase.total.toLocaleString()} MAD
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Payment status</span>
                  <StatusBadge status={activePurchase.status} />
                </div>
              </div>

              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setActivePurchase(null)}
                  className="flex-1 rounded-lg bg-indigo-600 py-2 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 cursor-pointer"
                >
                  Done
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[14px] border border-slate-200 bg-white shadow-card p-5">
          <h3 className="text-[14.5px] font-semibold text-slate-900">Purchases vs Sales</h3>
          <p className="mt-0.5 text-xs text-slate-500">Last 6 months, MAD</p>
          <div className="mt-4 flex items-end gap-3 h-40">
            {[58, 66, 74, 62, 88, 96].map((h, i) => (
              <div key={i} className="flex flex-1 items-end gap-1">
                <div className="flex-1 rounded-t bg-indigo-600" style={{ height: `${h}%` }} />
                <div className="flex-1 rounded-t bg-indigo-100" style={{ height: `${[38, 44, 41, 52, 49, 61][i]}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-slate-400">
            <span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span>
          </div>
        </div>

        <div className="rounded-[14px] border border-slate-200 bg-white shadow-card p-5">
          <h3 className="text-[14.5px] font-semibold text-slate-900">Top Suppliers</h3>
          <p className="mt-0.5 text-xs text-slate-500">By total spend this year</p>
          <div className="mt-4 space-y-3">
            {topSuppliers.map((s) => (
              <div key={s.name} className="flex items-center gap-3">
                <span className="w-32 text-[12.5px] text-slate-700 truncate">{s.name}</span>
                <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-indigo-600" style={{ width: `${s.pct}%` }} />
                </div>
                <span className="text-[12px] font-semibold text-slate-600">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
