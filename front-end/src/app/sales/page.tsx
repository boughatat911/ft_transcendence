"use client";

import { useState, useMemo } from "react";
import {
  ShoppingCart,
  Check,
  Clock,
  RotateCcw,
  Search,
  Plus,
  Download,
  X,
  Printer,
  Receipt,
  RotateCw,
} from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import StatisticCard from "@/components/sales/StatisticCard";
import Table, { type Order } from "@/components/sales/Table";
import FilterTabs from "@/components/sales/FilterTabs";
import StatusBadge from "@/components/sales/StatusBadge";
import EmployeeAvatar from "@/components/sales/EmployeeAvatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

// Backwards compatibility types & exports
export type Payment = {
  id: string;
  amount: number;
  status: "pending" | "processing" | "success" | "failed";
  email: string;
};

export const payments: Payment[] = [
  {
    id: "728ed52f",
    amount: 100,
    status: "pending",
    email: "m@example.com",
  },
  {
    id: "489e1d42",
    amount: 125,
    status: "processing",
    email: "example@gmail.com",
  },
];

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

// Sample orders data matching sellerflow.html
const allOrders: Order[] = [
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

export default function Sales() {
  const [dateRange, setDateRange] = useState("last30days");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const pageSize = 5;

  // Filter counts calculation
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: allOrders.length,
      Paid: 0,
      Pending: 0,
      Refunded: 0,
      Cancelled: 0,
    };

    allOrders.forEach((o) => {
      const s = o.status.toLowerCase();
      if (s === "paid") counts.Paid += 1;
      else if (s === "pending") counts.Pending += 1;
      else if (s === "refunded") counts.Refunded += 1;
      else if (s === "cancelled") counts.Cancelled += 1;
    });

    return counts;
  }, []);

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
    return allOrders.filter((order) => {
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
  }, [searchQuery, selectedEmployee, selectedPayment, selectedStatus]);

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
            onClick={() => {
              console.log("New sale initiated");
            }}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New sale
          </button>
        </div>
      </PageHead>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <StatisticCard
          title="Total Sales"
          value="62,400"
          currency="MAD"
          foot="1,284 orders"
          tone="indigo"
          stats="9.1%"
          trendDirection="up"
          icon={<ShoppingCart className="h-4 w-4 stroke-[1.9]" />}
        />
        <StatisticCard
          title="Paid Orders"
          value="1,192"
          foot="92.8% of all orders"
          tone="emerald"
          icon={<Check className="h-4 w-4 stroke-[2.2]" />}
        />
        <StatisticCard
          title="Unpaid Orders"
          value="67"
          foot="8,940 MAD outstanding"
          tone="amber"
          icon={<Clock className="h-4 w-4 stroke-[1.9]" />}
        />
        <StatisticCard
          title="Refunded"
          value="25"
          foot="2,110 MAD returned"
          tone="red"
          icon={<RotateCcw className="h-4 w-4 stroke-[1.9]" />}
        />
      </div>

      {/* Main Table Card */}
      <div className="rounded-[14px] border border-slate-200 bg-white shadow-card overflow-hidden">
        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-2.5 p-3.5 sm:px-4.5 border-b border-slate-100">
          {/* Search box with quick clear button */}
          <div className="relative flex-1 min-w-[200px] max-w-[280px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search order ID or customer…"
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-[13px] outline-none placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:ring-[3px] focus:ring-indigo-50 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Employee dropdown */}
          <select
            value={selectedEmployee}
            onChange={(e) => {
              setSelectedEmployee(e.target.value);
              setCurrentPage(1);
            }}
            className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card outline-none hover:border-slate-300 focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50 transition-all"
            aria-label="Filter by employee"
          >
            {employeeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Payment method dropdown */}
          <select
            value={selectedPayment}
            onChange={(e) => {
              setSelectedPayment(e.target.value);
              setCurrentPage(1);
            }}
            className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card outline-none hover:border-slate-300 focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50 transition-all"
            aria-label="Filter by payment method"
          >
            {paymentMethodOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Status Tabs with count badges */}
          <div className="w-full sm:w-auto sm:ml-auto">
            <FilterTabs
              tabs={statusTabItems}
              activeTab={selectedStatus}
              onChange={(s) => {
                setSelectedStatus(s);
                setCurrentPage(1);
              }}
              className="w-full sm:w-auto justify-between sm:justify-start"
            />
          </div>
        </div>

        {/* Empty state reset button if no orders match */}
        {filteredOrders.length === 0 && (
          <div className="p-8 text-center space-y-3">
            <p className="text-sm text-slate-500">
              No transactions match your current search and filter combination.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-indigo-600 hover:bg-slate-50 shadow-sm"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Reset all filters
            </button>
          </div>
        )}

        {/* Orders Table - Reusing shadcn Table primitives */}
        {filteredOrders.length > 0 && (
          <Table
            orders={paginatedOrders}
            totalOrders={filteredOrders.length > pageSize ? 1284 : filteredOrders.length}
            currentPage={currentPage}
            totalPages={totalPages > 1 ? totalPages : 257}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onViewOrder={(order) => setActiveOrder(order)}
          />
        )}
      </div>

      {/* Reusable shadcn Dialog: Interactive Order Details */}
      <Dialog
        open={!!activeOrder}
        onOpenChange={(open) => !open && setActiveOrder(null)}
      >
        <DialogContent className="max-w-md">
          {activeOrder && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-indigo-600" />
                  <DialogTitle>Order {activeOrder.id}</DialogTitle>
                </div>
                <DialogDescription>
                  Transaction recorded by {activeOrder.employee.name} on {activeOrder.date}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 text-[13px] py-1">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Customer</span>
                  <span className="font-semibold text-slate-800">{activeOrder.customer}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Date & Time</span>
                  <span className="text-slate-700">{activeOrder.date}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Cashier / Staff</span>
                  <div className="flex items-center gap-1.5">
                    <EmployeeAvatar name={activeOrder.employee.name} color={activeOrder.employee.color} />
                    <span className="font-medium text-slate-800">{activeOrder.employee.name}</span>
                  </div>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Payment Method</span>
                  <StatusBadge status="neutral" label={activeOrder.payment} showDot={false} />
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Payment Status</span>
                  <StatusBadge status={activeOrder.status} />
                </div>
                <div className="flex justify-between py-2 text-[15px] font-bold">
                  <span className="text-slate-900">Total Amount</span>
                  <span className={activeOrder.total < 0 ? "text-red-600" : "text-indigo-600"}>
                    {activeOrder.total < 0
                      ? `−${Math.abs(activeOrder.total)} MAD`
                      : `${activeOrder.total.toLocaleString("en-US")} MAD`}
                  </span>
                </div>
              </div>

              <DialogFooter>
                <button
                  type="button"
                  onClick={() => window.print?.()}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Printer className="h-4 w-4 text-slate-500" />
                  Print receipt
                </button>
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  className="flex-1 rounded-lg bg-indigo-600 py-2 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 cursor-pointer"
                >
                  Done
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
