"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { ShoppingCart, Check, Plus } from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import Table from "@/components/sales/Table";
import SalesStats from "@/components/sales/SalesStats";
import SalesFilters from "@/components/sales/SalesFilters";
import OrderDetailsDialog from "@/components/sales/OrderDetailsDialog";
import { Order, SalesStat } from "@/components/sales/types";

import { getSales } from "@/lib/api/sales";

const dateRangeOptions = [
  { value: "last30days", label: "Last 30 days" },
  { value: "today", label: "Today" },
  { value: "thismonth", label: "This month" },
];

const paymentMethodOptions = [
  { value: "all", label: "All payment methods" },
  { value: "Cash", label: "Cash" },
  { value: "TPE", label: "TPE" },
];

export default function SalesPage() {
  const [dateRange, setDateRange] = useState("last30days");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let cancelled = false;
    getSales()
      .then((rows) => {
        if (!cancelled)
          setOrders(
            rows.map((sale) => ({
              id: sale.receipt_number,
              customer: sale.customer_id
                ? "Customer #" + sale.customer_id
                : "Walk-in customer",
              date: sale.created_at,
              employee: {
                name: sale.user_id ? "Cashier #" + sale.user_id : "Unassigned",
              },
              payment: sale.payment_method === "cash" ? "Cash" : "TPE",
              total: Number(sale.total),
              status: sale.status,
            })),
          );
      })
      .catch((error) => {
        if (!cancelled) setError(error.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const employeeOptions = [
    { value: "all", label: "All employees" },
    ...Array.from(new Set(orders.map((order) => order.employee.name))).map(
      (name) => ({ value: name, label: name }),
    ),
  ];
  const stats: SalesStat[] = [
    {
      title: "Paid sales",
      value: orders
        .filter((order) => order.status === "paid")
        .reduce((sum, order) => sum + order.total, 0)
        .toFixed(2),
      currency: "MAD",
      foot: "All recorded sales",
      tone: "indigo",
      icon: <ShoppingCart />,
    },
    {
      title: "Orders",
      value: String(orders.length),
      foot: "All recorded orders",
      tone: "emerald",
      icon: <Check />,
    },
  ];

  const pageSize = 5;

  // Filter counts calculation
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: orders.length,
      Paid: 0,
      Pending: 0,
      Refunded: 0,
      Cancelled: 0,
    };

    orders.forEach((o) => {
      const s = o.status.toLowerCase();
      if (s === "paid") counts.Paid += 1;
      else if (s === "pending") counts.Pending += 1;
      else if (s === "refunded") counts.Refunded += 1;
      else if (s === "cancelled") counts.Cancelled += 1;
    });

    return counts;
  }, [orders]);

  const statusTabItems = useMemo(() => {
    return [
      { value: "All", label: "All", count: statusCounts.All },
      { value: "Paid", label: "Paid", count: statusCounts.Paid },
      { value: "Pending", label: "Pending", count: statusCounts.Pending },
      { value: "Refunded", label: "Refunded", count: statusCounts.Refunded },
      { value: "Cancelled", label: "Cancelled", count: statusCounts.Cancelled },
    ];
  }, [statusCounts]);

  // Filter orders according to user selection
  const filteredOrders = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    if (dateRange === "last30days") start.setDate(now.getDate() - 29);
    if (dateRange === "thismonth") start.setDate(1);
    start.setHours(0, 0, 0, 0);
    return orders.filter((order) => {
      if (new Date(order.date) < start || new Date(order.date) > now)
        return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesId = order.id.toLowerCase().includes(query);
        const matchesCustomer = order.customer.toLowerCase().includes(query);
        if (!matchesId && !matchesCustomer) return false;
      }

      if (
        selectedEmployee !== "all" &&
        order.employee.name !== selectedEmployee
      ) {
        return false;
      }

      if (
        selectedPayment !== "all" &&
        order.payment.toLowerCase() !== selectedPayment.toLowerCase()
      ) {
        return false;
      }

      if (
        selectedStatus !== "All" &&
        order.status.toLowerCase() !== selectedStatus.toLowerCase()
      ) {
        return false;
      }

      return true;
    });
  }, [
    orders,
    dateRange,
    searchQuery,
    selectedEmployee,
    selectedPayment,
    selectedStatus,
  ]);

  // Paginated slice
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredOrders.slice(startIndex, startIndex + pageSize);
  }, [filteredOrders, currentPage]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedEmployee("all");
    setSelectedPayment("all");
    setSelectedStatus("All");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-[18px]">
      {/* Page Header */}
      <PageHead
        title="Sales & Orders"
        subtitle="Track every transaction, payment, and refund."
      >
        <div className="flex flex-wrap items-center gap-[9px]">
          <select
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              setCurrentPage(1);
            }}
            className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card outline-none hover:border-slate-300 focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50 transition-all"
            aria-label="Select date range"
          >
            {dateRangeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Link href="/caisse">
            <button
              type="button"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              New sale
            </button>
          </Link>
        </div>
      </PageHead>

      <button
        type="button"
        onClick={() => {
          setError("");
          setLoading(true);
          setReload((value) => value + 1);
        }}
      >
        Refresh sales
      </button>
      {loading && <p role="status">Loading sales...</p>}
      {error && <p role="alert">{error}</p>}
      {/* KPI Cards Grid */}
      <SalesStats stats={stats} />

      {!loading && !error && filteredOrders.length === 0 && (
        <p>No sales match these filters.</p>
      )}
      {/* Filters and Table Container */}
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
          paymentMethodOptions={paymentMethodOptions}
          selectedStatus={selectedStatus}
          onStatusChange={(val) => {
            setSelectedStatus(val);
            setCurrentPage(1);
          }}
          statusTabItems={statusTabItems}
          onResetFilters={handleResetFilters}
          hasResults={filteredOrders.length > 0}
        />

        {filteredOrders.length > 0 && (
          <div className="rounded-[14px] border border-slate-200 bg-white shadow-card overflow-hidden">
            <Table
              orders={paginatedOrders}
              totalOrders={filteredOrders.length}
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onViewOrder={(order) => setActiveOrder(order)}
            />
          </div>
        )}
      </div>

      {/* Order Details Dialog */}
      <OrderDetailsDialog
        order={activeOrder}
        onClose={() => setActiveOrder(null)}
      />
    </div>
  );
}
