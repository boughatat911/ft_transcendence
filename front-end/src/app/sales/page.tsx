"use client";

import { useState, useMemo } from "react";
import {
  ShoppingCart,
  Check,
  Clock,
  RotateCcw,
  Plus,
  Download,
} from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import Table from "@/components/sales/Table";
import SalesStats from "@/components/sales/SalesStats";
import SalesFilters from "@/components/sales/SalesFilters";
import OrderDetailsDialog from "@/components/sales/OrderDetailsDialog";
import { Order, SalesStat } from "@/components/sales/types";

// Sample orders data matching sellerflow.html
const initialOrders: Order[] = [
  {
    id: "#SF1204",
    customer: "Nadia Lamrani",
    date: "Sep 16, 13:55",
    employee: { name: "Sara B.", initials: "SB", color: "green" },
    payment: "Cash",
    total: 425,
    status: "paid",
  },
  {
    id: "#SF1203",
    customer: "Karim Benali",
    date: "Sep 16, 12:10",
    employee: { name: "Youssef K.", initials: "YK", color: "sky" },
    payment: "Card",
    total: 890,
    status: "paid",
  },
  {
    id: "#SF1202",
    customer: "Salma Rahmouni",
    date: "Sep 16, 10:34",
    employee: { name: "Imane R.", initials: "IR", color: "amber" },
    payment: "Transfer",
    total: 1260,
    status: "pending",
  },
  {
    id: "#SF1042",
    customer: "Hicham Ouali",
    date: "Sep 15, 17:22",
    employee: { name: "Sara B.", initials: "SB", color: "green" },
    payment: "Cash",
    total: -90,
    status: "refunded",
  },
  {
    id: "#SF1041",
    customer: "Walk-in customer",
    date: "Sep 15, 16:08",
    employee: { name: "Youssef K.", initials: "YK", color: "sky" },
    payment: "Cash",
    total: 310,
    status: "cancelled",
  },
  {
    id: "#SF1040",
    customer: "Omar Tazi",
    date: "Sep 15, 14:45",
    employee: { name: "Sara B.", initials: "SB", color: "green" },
    payment: "Card",
    total: 650,
    status: "paid",
  },
  {
    id: "#SF1039",
    customer: "Fatima Zahra",
    date: "Sep 15, 11:20",
    employee: { name: "Imane R.", initials: "IR", color: "amber" },
    payment: "Transfer",
    total: 2150,
    status: "paid",
  },
  {
    id: "#SF1038",
    customer: "Reda Chraibi",
    date: "Sep 14, 18:30",
    employee: { name: "Youssef K.", initials: "YK", color: "sky" },
    payment: "Cash",
    total: 180,
    status: "pending",
  },
  {
    id: "#SF1037",
    customer: "Amina El Amrani",
    date: "Sep 14, 16:15",
    employee: { name: "Sara B.", initials: "SB", color: "green" },
    payment: "Card",
    total: -140,
    status: "refunded",
  },
  {
    id: "#SF1036",
    customer: "Mehdi Mansouri",
    date: "Sep 14, 12:05",
    employee: { name: "Imane R.", initials: "IR", color: "amber" },
    payment: "Transfer",
    total: 540,
    status: "cancelled",
  },
];

import NewSaleDialog from "@/components/sales/NewSaleDialog";

const dateRangeOptions = [
  { value: "last30days", label: "Last 30 days" },
  { value: "today", label: "Today" },
  { value: "thismonth", label: "This month" },
];

const employeeOptions = [
  { value: "all", label: "All employees" },
  { value: "Sara B.", label: "Sara B." },
  { value: "Youssef K.", label: "Youssef K." },
  { value: "Imane R.", label: "Imane R." },
];

const paymentMethodOptions = [
  { value: "all", label: "All payment methods" },
  { value: "Cash", label: "Cash" },
  { value: "Card", label: "Card" },
  { value: "Transfer", label: "Transfer" },
];

const stats: SalesStat[] = [
  {
    title: "Total Sales",
    value: "62,400",
    currency: "MAD",
    foot: "1,284 orders",
    tone: "indigo",
    stats: "9.1%",
    trendDirection: "up",
    icon: <ShoppingCart className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Paid Orders",
    value: "1,192",
    foot: "92.8% of all orders",
    tone: "emerald",
    icon: <Check className="h-4 w-4 stroke-[2.2]" />,
  },
  {
    title: "Unpaid Orders",
    value: "67",
    foot: "8,940 MAD outstanding",
    tone: "amber",
    icon: <Clock className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Refunded",
    value: "25",
    foot: "2,110 MAD returned",
    tone: "red",
    icon: <RotateCcw className="h-4 w-4 stroke-[1.9]" />,
  },
];

export default function SalesPage() {
  const [dateRange, setDateRange] = useState("last30days");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [isNewSaleOpen, setIsNewSaleOpen] = useState(false);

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
    return orders.filter((order) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesId = order.id.toLowerCase().includes(query);
        const matchesCustomer = order.customer.toLowerCase().includes(query);
        if (!matchesId && !matchesCustomer) return false;
      }

      if (selectedEmployee !== "all" && order.employee.name !== selectedEmployee) {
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
  }, [orders, searchQuery, selectedEmployee, selectedPayment, selectedStatus]);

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

  const handleExport = () => {
    setExportMessage(`Exported CSV for ${dateRange}!`);
    setTimeout(() => setExportMessage(null), 3000);
  };

  const handleAddOrder = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    setExportMessage("New sale recorded successfully!");
    setTimeout(() => setExportMessage(null), 3000);
  };

  return (
    <div className="space-y-[18px]">
      {/* Page Header */}
      <PageHead
        title="Sales & Orders"
        subtitle="Track every transaction, payment, and refund."
      >
        <div className="flex flex-wrap items-center gap-[9px]">
          {exportMessage && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 animate-in fade-in">
              <Check className="h-3.5 w-3.5" />
              {exportMessage}
            </span>
          )}

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card outline-none hover:border-slate-300 focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50 transition-all"
            aria-label="Select date range"
          >
            {dateRangeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-card hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            Export
          </button>

          <button
            type="button"
            onClick={() => setIsNewSaleOpen(true)}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New sale
          </button>
        </div>
      </PageHead>

      {/* KPI Cards Grid */}
      <SalesStats stats={stats} />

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

      {/* New Sale Dialog */}
      <NewSaleDialog
        open={isNewSaleOpen}
        onClose={() => setIsNewSaleOpen(false)}
        onAddOrder={handleAddOrder}
        employees={employeeOptions.filter((o) => o.value !== "all").map((o) => o.label)}
        paymentMethods={paymentMethodOptions.filter((o) => o.value !== "all").map((o) => o.label)}
      />
    </div>
  );
}
