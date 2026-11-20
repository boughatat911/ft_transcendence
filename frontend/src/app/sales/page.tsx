"use client";

import { useState, useMemo } from "react";
import Link from 'next/link';
import {
  ShoppingCart,
  Check,
  Clock,
  RotateCcw,
  Plus,
} from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import Table from "@/components/sales/Table";
import SalesStats from "@/components/sales/SalesStats";
import SalesFilters from "@/components/sales/SalesFilters";
import OrderDetailsDialog from "@/components/sales/OrderDetailsDialog";
import type { Order, SalesStat } from "@/components/sales/types";

const initialOrders: Order[] = [
  {
    id: "#SF1204",
    customer: "Nadia Lamrani",
    date: "2026-11-20T13:55:00",
    employee: { name: "Sara B.", initials: "SB", color: "green" },
    payment: "Cash",
    total: 425,
    status: "paid",
  },
  {
    id: "#SF1203",
    customer: "Karim Benali",
    date: "2026-11-20T13:55:00",
    employee: { name: "Youssef K.", initials: "YK", color: "sky" },
    payment: "Card",
    total: 890,
    status: "paid",
  },
  {
    id: "#SF1202",
    customer: "Salma Rahmouni",
    date: "2026-10-10T17:22:00",
    employee: { name: "Imane R.", initials: "IR", color: "amber" },
    payment: "Transfer",
    total: 1260,
    status: "pending",
  },
  {
    id: "#SF1042",
    customer: "Hicham Ouali",
    date: "2026-09-16T18:30:00",
    employee: { name: "Sara B.", initials: "SB", color: "green" },
    payment: "Cash",
    total: -90,
    status: "refunded",
  },
  {
    id: "#SF1041",
    customer: "Walk-in customer",
    date: "2025-10-22T19:30:00",
    employee: { name: "Youssef K.", initials: "YK", color: "sky" },
    payment: "Cash",
    total: 310,
    status: "cancelled",
  },
  {
    id: "#SF1040",
    customer: "Omar Tazi",
    date: "2026-11-18T00:40:00",
    employee: { name: "Sara B.", initials: "SB", color: "green" },
    payment: "Card",
    total: 650,
    status: "paid",
  },
];

const dateRangeOptions = [
  { value: "all", label: "All time" },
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

const isWithinDateRange = (date: string, range: string) => {
  const orderDate = new Date(date);
  const now = new Date();

  if (range === "today") {
    return orderDate.toDateString() === now.toDateString();
  }

  if (range === "thismonth") {
    return (
      orderDate.getMonth() === now.getMonth() &&
      orderDate.getFullYear() === now.getFullYear()
    );
  }

  return true;
};

export default function SalesPage() {
  const [dateRange, setDateRange] = useState("all");//
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const orders = initialOrders;

  const pageSize = 5;

  const statusTabItems = [
    { value: "All", label: "All" },
    { value: "Paid", label: "Paid" },
    { value: "Pending", label: "Pending" },
    { value: "Refunded", label: "Refunded" },
    { value: "Cancelled", label: "Cancelled" },
  ];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (!isWithinDateRange(order.date, dateRange)) {
        return false;
      }
      const query = searchQuery.trim().toLowerCase();
      if (query) {
        const matchesId = order.id.toLowerCase().includes(query);
        const matchesCustomer = order.customer.toLowerCase().includes(query);
        if (!matchesId && !matchesCustomer)
          return false;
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
  }, [orders, dateRange, searchQuery, selectedEmployee, selectedPayment, selectedStatus]);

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
    setDateRange("all");
    setSelectedEmployee("all");
    setSelectedPayment("all");
    setSelectedStatus("All");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-[18px]">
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

          <Link
            href="/caisse"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            New sale
          </Link>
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
    </div>
  );
}
