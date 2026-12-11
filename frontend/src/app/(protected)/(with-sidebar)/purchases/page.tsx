"use client";

import { useState, useEffect, useCallback } from "react";
import PageHead from "@/components/ui/PageHead";
import { Package } from "lucide-react";
import PurchasesVsSalesChart from "@/components/purchases/PurchasesVsSalesChart";
import PurchaseStats from "@/components/purchases/PurchaseStats";
import PurchaseTable from "@/components/purchases/PurchaseTable";
import PurchaseDetailsDialog from "@/components/purchases/PurchaseDetailsDialog";
import TopSuppliers from "@/components/purchases/TopSuppliers";
import SuppliersDialog from "@/components/purchases/SuppliersDialog";
import NewPurchaseDialog from "@/components/purchases/NewPurchaseDialog";
import type { Purchase, TopSupplier, PurchaseStat } from "@/components/purchases/types";
import { getApiBase, authFetch } from "@/utils/api";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import { useToast } from "@/components/ui/ToastProvider";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import AccessDenied from "@/components/shared/AccessDenied";
import { useTranslation } from "@/i18n/TranslationContext";

type ChartData = {
  months: string[];
  sales: number[];
  purchases: number[];
};

const pageSize = 4;

export default function PurchasesPage() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState("all");
  const [supplier, setSupplier] = useState("All suppliers");
  const [supplierOptions, setSupplierOptions] = useState<string[]>([]);
  const [productOptions, setProductOptions] = useState<{ id: number; name: string; stock: number }[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [activePurchase, setActivePurchase] = useState<Purchase | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [stats, setStats] = useState<PurchaseStat[]>([]);
  const [topSuppliers, setTopSuppliers] = useState<TopSupplier[]>([]);
  const [chartData, setChartData] = useState<ChartData>({
    months: [],
    sales: [],
    purchases: [],
  });
  const [accessDenied, setAccessDenied] = useState(false);
  
  const [totalPurchases, setTotalPurchases] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [isSuppliersOpen, setIsSuppliersOpen] = useState(false);
  const [isNewPurchaseOpen, setIsNewPurchaseOpen] = useState(false);
  const [statusConfirm, setStatusConfirm] = useState<{ id: string; status: Purchase["status"] } | null>(null);

  const { toast } = useToast();

  const fetchStats = useCallback(async () => {
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/purchases/stats`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setStats(
            data.map((item: PurchaseStat) => ({
              ...item,
              icon: <Package className="h-4 w-4" />,
            }))
          );
        }
      }
    } catch {
      toast(t("purch.toasts.loadStatsError"), "error");
    }
  }, []);

  const fetchChart = useCallback(async () => {
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/purchases/chart`);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.months)) {
          setChartData(data);
        }
      }
    } catch {
      toast(t("purch.toasts.loadChartError"), "error");
    }
  }, []);

  const fetchTopSuppliers = useCallback(async () => {
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/purchases/top-suppliers`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setTopSuppliers(data);
        }
      }
    } catch {
      toast(t("purch.toasts.loadTopSuppliersError"), "error");
    }
  }, []);

  const fetchSuppliers = useCallback(async () => {
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/purchases/suppliers`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setSupplierOptions(data);
        }
      }
    } catch {
      toast(t("purch.toasts.loadSuppliersError"), "error");
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/purchases/products`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setProductOptions(data);
        }
      }
    } catch {
      toast(t("purch.toasts.loadProductsError"), "error");
    }
  }, []);

  const fetchPurchases = useCallback(async () => {
    setLoading(true);
    try {
      const apiBase = getApiBase();
      const params = new URLSearchParams({
        status: filter,
        supplier,
        page: currentPage.toString(),
        pageSize: pageSize.toString(),
      });

      const res = await authFetch(`${apiBase}/purchases?${params.toString()}`);

	  if (res.status === 403) {
		setAccessDenied(true);
		setPurchases([]);
		setTotalPurchases(0);
		setTotalPages(1);
		return;
	  }
      if (res.ok) {
		setAccessDenied(false);
        const data = await res.json();
        if (data && Array.isArray(data.purchases)) {
          setPurchases(data.purchases);
          setTotalPurchases(data.totalPurchases || 0);
          setTotalPages(Math.max(1, data.totalPages || 1));
          return;
        }
      }
      setPurchases([]);
      setTotalPurchases(0);
      setTotalPages(1);
    } catch {
      toast(t("purch.toasts.loadPurchasesError"), "error");
      setPurchases([]);
      setTotalPurchases(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [filter, supplier, currentPage]);

  const updatePurchaseStatus = async (id: string, status: Purchase["status"]) => {
    setStatusConfirm({ id, status });
  };

  const executeStatusUpdate = async () => {
    if (!statusConfirm) return;
    const { id, status } = statusConfirm;
    setStatusConfirm(null);
    try {
      const apiBase = getApiBase();
      const res = await authFetch(
        `${apiBase}/purchases/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: status.toLowerCase() }),
        }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to update purchase status");
      }

      await fetchPurchases();
      await fetchStats();
      toast(t("purch.toasts.statusUpdated", { status }), "success");
    } catch (err: any) {
      toast(err.message || t("purch.toasts.statusUpdateError"), "error");
    }
  };

  const handleAddSupplier = async (newSup: string) => {
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/purchases/suppliers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newSup }),
      });

      if (res.ok) {
        await fetchSuppliers();
        await fetchStats();
        toast(t("purch.toasts.supplierAdded", { name: newSup }), "success");
      }
    } catch {
      toast(t("purch.toasts.addSupplierError"), "error");
    }
  };

  const handleAddPurchase = async (newPur: Purchase): Promise<string | null> => {
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/purchases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplier: newPur.supplier,
          product: newPur.product,
          items: newPur.items,
          total: newPur.total,
          status: newPur.status.toLowerCase(),
          productId: newPur.productId,
          sellingPrice: newPur.sellingPrice,
          vatRate: newPur.vatRate,
          vatDeductible: newPur.vatDeductible,
          paymentMethod: newPur.paymentMethod,
          dueDate: newPur.dueDate,
        }),
      });

      if (res.ok) {
        await fetchPurchases();
        await fetchStats();
        await fetchChart();
        await fetchTopSuppliers();
        await fetchProducts();
        toast(t("purch.toasts.purchaseCreated"), "success");
        return null;
      }
      const body = await res.json().catch(() => null);
      const message = Array.isArray(body?.message) ? body.message.join(" ") : body?.message;
      return typeof message === "string" && message ? message : t("purch.toasts.purchaseCreateError");
    } catch {
      return t("purch.toasts.networkError");
    }
  };

  useEffect(() => {
    fetchStats();
    fetchChart();
    fetchTopSuppliers();
    fetchSuppliers();
    fetchProducts();
  }, [fetchStats, fetchChart, fetchTopSuppliers, fetchSuppliers, fetchProducts]);

  useEffect(() => {
    fetchPurchases();
  }, [fetchPurchases]);
  if (accessDenied) {
	return (
	  <AccessDenied message={t("purch.page.accessDenied")} />
	);
  }
  return (
    <div className="space-y-6">
      <PageHead title={t("purch.page.title")} subtitle={t("purch.page.subtitle")}>
        <button
          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          onClick={() => setIsSuppliersOpen(true)}
        >
          {t("purch.page.suppliersBtn")}
        </button>
        <button
          className="cursor-pointer rounded-lg bg-indigo-600 px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700 transition-colors"
          onClick={() => setIsNewPurchaseOpen(true)}
        >
          {t("purch.page.newPurchaseBtn")}
        </button>
      </PageHead>

      <PurchaseStats stats={stats} />

      {loading ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
          <BouncingDots className="w-16 text-indigo-600" />
          <p className="mt-4 text-xs font-medium text-slate-400">{t("purch.page.loading")}</p>
        </div>
      ) : (
        <PurchaseTable
          purchases={purchases}
          totalPurchases={totalPurchases}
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
      )}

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
        products={productOptions}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-[14px] border border-slate-200 bg-white shadow-card p-5">
          <PurchasesVsSalesChart
            months={chartData.months.length > 0 ? chartData.months : undefined}
            sales={chartData.sales.length > 0 ? chartData.sales : undefined}
            purchases={chartData.purchases.length > 0 ? chartData.purchases : undefined}
          />
        </div>
        <TopSuppliers suppliers={topSuppliers} />
      </div>

      <ConfirmDialog
        open={!!statusConfirm}
        title={statusConfirm?.status === "Paid" ? t("purch.confirm.markAsPaidTitle") : t("purch.confirm.updateStatusTitle")}
        description={t("purch.confirm.description", { status: statusConfirm?.status ?? "" })}
        confirmLabel={statusConfirm?.status === "Paid" ? t("purch.confirm.markPaidBtn") : t("purch.confirm.confirmBtn")}
        tone={statusConfirm?.status === "Paid" ? "green" : "red"}
        onConfirm={executeStatusUpdate}
        onCancel={() => setStatusConfirm(null)}
      />
    </div>
  );
}
