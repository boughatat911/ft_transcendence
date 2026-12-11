"use client";

import { useState, useEffect, useCallback, useContext } from "react";
import Link from 'next/link';
import {
  ShoppingCart,
  Check,
  RotateCcw,
  Plus,
} from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import Table from "@/components/sales/Table";
import SalesStats from "@/components/sales/SalesStats";
import SalesFilters from "@/components/sales/SalesFilters";
import OrderDetailsDialog from "@/components/sales/OrderDetailsDialog";
import type { Order, SalesStat } from "@/components/sales/types";
import { getApiBase, authFetch } from "@/utils/api";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import { useToast } from "@/components/ui/ToastProvider";
import AccessDenied from "@/components/shared/AccessDenied";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { AuthContext } from "@/contexts/AuthContext";
import { useTranslation } from "@/i18n/TranslationContext";

export type EmployeeOption = {
  value: string | number;
  label: string;
};

const pageSize = 5;

export default function SalesPage() {
  const { t } = useTranslation();

  const dateRangeOptions = [
    { value: "all", label: t("sales.allTime") },
    { value: "today", label: t("sales.today") },
    { value: "thismonth", label: t("sales.thisMonth") },
  ];
  const [dateRange, setDateRange] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<SalesStat[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [employeeOptions, setEmployeeOptions] = useState<EmployeeOption[]>([{ value: "all", label: t("caisseSales.allEmployees") }]);
  const [accessDenied, setAccessDenied] = useState(false);
  const [refundTarget, setRefundTarget] = useState<string | null>(null);
  const { authCon } = useContext(AuthContext);
  const user = authCon?.authUser;

  const statusTabItems = [
    { value: "All", label: t("common.all") },
    { value: "Paid", label: t("common.paid") },
    { value: "Refunded", label: t("sales.refunded") },
  ];

  const { toast } = useToast();

  const fetchStats = useCallback(async () => {
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/sales/stats`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const mapped = data.map((item: SalesStat) => ({
            ...item,
            icon: attachStatIcon(item.title),
          }));
          setStats(mapped);
        }
      }
    } catch {
      toast(t("sales.couldNotLoadStats"), "error");
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const apiBase = getApiBase();
      const params = new URLSearchParams({
        dateRange,
        search: searchQuery.trim(),
        employee: selectedEmployee,
        payment: selectedPayment,
        status: selectedStatus,
        page: currentPage.toString(),
        pageSize: pageSize.toString(),
      });

      const res = await authFetch(`${apiBase}/sales?${params.toString()}`);

      if (res.status === 403) {
        setAccessDenied(true);
        setOrders([]);
        setStats([]);
        setActiveOrder(null);
        setTotalOrders(0);
        setTotalPages(1);
        return;
      }

      if (res.ok) {
        setAccessDenied(false);
        const data = await res.json();
        if (data && Array.isArray(data.orders)) {
          setOrders(data.orders);
          setTotalOrders(data.totalOrders || 0);
          setTotalPages(Math.max(1, data.totalPages || 1));
          return;
        }
      }
      setOrders([]);
      setTotalOrders(0);
      setTotalPages(1);
    } catch {
      toast(t("sales.couldNotLoadSales"), "error");
      setOrders([]);
      setTotalOrders(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [dateRange, searchQuery, selectedEmployee, selectedPayment, selectedStatus, currentPage]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setDateRange("all");
    setSelectedEmployee("all");
    setSelectedPayment("all");
    setSelectedStatus("All");
    setCurrentPage(1);
  };

  const handleRefundOrder = async (orderId: string) => {
    setRefundTarget(orderId);
  };

  const executeRefund = async () => {
    const orderId = refundTarget;
    if (!orderId) return;
    setRefundTarget(null);
    try {
      const apiBase = getApiBase();
      const res = await authFetch(`${apiBase}/sales/${encodeURIComponent(orderId)}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Customer return" }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || t("sales.failedRefund"));
      }

      toast(t("sales.orderRefundedSuccess", { id: orderId }), "success");
      setActiveOrder(null);
      await fetchOrders();
      await fetchStats();
    } catch (err: any) {
      toast(err.message || t("sales.errorRefund"), "error");
    }
  };

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const apiBase = getApiBase();
        const res = await authFetch(`${apiBase}/employee`);
        if (res.ok) {
          const data = await res.json();
          const options: EmployeeOption[] = [{ value: "all", label: t("caisseSales.allEmployees") }];
          if (Array.isArray(data)) {
            data.forEach((emp: { id: number; FullName?: string; name?: string }) => {
              const name = emp.FullName || emp.name || "Unknown";
              options.push({ value: emp.id, label: name });
            });
          }
          setEmployeeOptions(options);
        }
      } catch {
        toast(t("sales.couldNotLoadEmployees"), "error");
      }
    };
    if (user?.role === "admin") {
      fetchEmployees();
    }
  }, []);

  const attachStatIcon = (title: string) => {
    switch (title.toLowerCase()) {
      case "total sales":
        return <ShoppingCart className="h-4 w-4 stroke-[1.9]" />;
      case "paid orders":
        return <Check className="h-4 w-4 stroke-[2.2]" />;
      case "refunded":
        return <RotateCcw className="h-4 w-4 stroke-[1.9]" />;
      default:
        return <ShoppingCart className="h-4 w-4 stroke-[1.9]" />;
    }
  };
  if (accessDenied) {
    return (
        <AccessDenied message={t("sales.noPermission")} />
    );
  }
  return (
    <div className="space-y-[18px]">
      <PageHead
        title={t("sales.title")}
        subtitle={t("caisseSales.subtitle")}
      >
        <div className="flex flex-wrap items-center gap-[9px]">
          <select
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              setCurrentPage(1);
            }}
            className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card outline-none hover:border-slate-300 focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50 transition-all"
            aria-label={t("misc.selectDateRange")}
          >
            {dateRangeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Link
            href="/caisse"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {t("caisseSales.newSale")}
          </Link>
        </div>
      </PageHead>

      {stats.length > 0 && <SalesStats stats={stats} />}

      <div className="space-y-4">
        <SalesFilters
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          selectedEmployee={selectedEmployee}
          onEmployeeChange={(val) => {
            setSelectedEmployee(val);
            setCurrentPage(1);
          }}
          employeeOptions={employeeOptions}
          selectedPayment={selectedPayment}
          onPaymentChange={(val) => {
            setSelectedPayment(val);
            setCurrentPage(1);
          }}
          paymentMethodOptions={[
            { value: "all", label: t("sales.allPaymentMethods") },
            { value: "Cash", label: t("sales.cash") },
            { value: "TPE", label: t("caisseSales.tpe") },
          ]}
          selectedStatus={selectedStatus}
          onStatusChange={(val) => {
            setSelectedStatus(val);
            setCurrentPage(1);
          }}
          statusTabItems={statusTabItems}
          onResetFilters={handleResetFilters}
          hasResults={totalOrders > 0}
        />

        {loading ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
            <BouncingDots className="w-16 text-indigo-600" />
            <p className="mt-4 text-xs font-medium text-slate-400">{t("sales.loadingTransactions")}</p>
          </div>
        ) : totalOrders > 0 ? (
          <div className="rounded-[14px] border border-slate-200 bg-white shadow-card overflow-hidden">
            <Table
              orders={orders}
              totalOrders={totalOrders}
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onViewOrder={(order) => setActiveOrder(order)}
            />
          </div>
        ) : (
          <div className="rounded-[14px] border border-slate-200 bg-white p-10 text-center shadow-card space-y-2">
            <ShoppingCart className="h-8 w-8 text-slate-300 mx-auto" />
            <h4 className="text-[14.5px] font-semibold text-slate-800">{t("caisseSales.noTransactionsFound")}</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {t("caisseSales.noSalesRecorded")}
            </p>
          </div>
        )}
      </div>

      <OrderDetailsDialog
        order={activeOrder}
        onClose={() => setActiveOrder(null)}
        onRefund={handleRefundOrder}
      />

      <ConfirmDialog
        open={!!refundTarget}
        title={t("caisseSales.refundOrder")}
        description={<>{t("caisseSales.refundConfirm", { id: refundTarget || "" })}</>}
        confirmLabel={t("sales.refund")}
        tone="red"
        onConfirm={executeRefund}
        onCancel={() => setRefundTarget(null)}
      />
    </div>
  );
}