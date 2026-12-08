
"use client";

import { useCallback, useEffect, useState } from "react";
import {
    Search,
    ShoppingCart,
    TrendingUp,
    CreditCard,
    Receipt,
    ChevronLeft,
    ChevronRight,
    RefreshCw,
} from "lucide-react";
import { useApiCall } from "@/lib/APICall";

type Sale = {
    id: number;
    orderNumber: string;
    customerName: string | null;
    organization: {
        id: number;
        name: string;
    };
    paymentMethod: string;
    status: string;
    subtotal: number;
    discount: number;
    total: number;
    createdAt: string;
};

type SalesResponse = {
    data: Sale[];
    summary: {
        totalSales: number;
        paidSales: number;
        totalRevenue: number;
    };
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
};

const formatMoney = (amount: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "MAD",
        maximumFractionDigits: 2,
    }).format(amount);

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

const statusStyles: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-700",
    refunded: "bg-amber-50 text-amber-700",
    cancelled: "bg-red-50 text-red-700",
};

export default function PlatformSalesPage() {
    const apiCall = useApiCall();

    const [sales, setSales] = useState<Sale[]>([]);
    const [summary, setSummary] = useState<SalesResponse["summary"]>({
        totalSales: 0,
        paidSales: 0,
        totalRevenue: 0,
    });

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("");

    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchSales = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                page: String(page),
                limit: "10",
                search,
                status,
                paymentMethod,
            });

            const response = await apiCall(
                `/api/super-admin/sales?${params.toString()}`,
                {
                    method: "GET",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch platform sales.");
            }

            const result: SalesResponse = await response.json();

            setSales(result.data);
            setSummary(result.summary);
            setTotal(result.pagination.total);
            setTotalPages(result.pagination.totalPages);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [apiCall, page, search, status, paymentMethod]);

    useEffect(() => {
        fetchSales();
    }, [fetchSales]);

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleStatus = (value: string) => {
        setStatus(value);
        setPage(1);
    };

    const handlePaymentMethod = (value: string) => {
        setPaymentMethod(value);
        setPage(1);
    };

    return (
        <div className="space-y-7 pb-8">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[#263C3A]">
                        Platform Sales
                    </h1>
                    <p className="mt-1 text-sm text-[#829391]">
                        Monitor all transactions across SellerFlow organizations.
                    </p>
                </div>

                <button
                    onClick={fetchSales}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#E1EBEA] bg-white px-4 py-2.5 text-sm font-medium text-[#398C88] transition hover:bg-[#F0F7F8] disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <SummaryCard
                    title="Total Sales"
                    value={summary.totalSales.toLocaleString()}
                    icon={<ShoppingCart size={21} />}
                    description="Across all organizations"
                />

                <SummaryCard
                    title="Paid Sales"
                    value={summary.paidSales.toLocaleString()}
                    icon={<Receipt size={21} />}
                    description="Successfully paid transactions"
                />

                <SummaryCard
                    title="Total Revenue"
                    value={formatMoney(summary.totalRevenue)}
                    icon={<TrendingUp size={21} />}
                    description="Revenue from paid sales"
                />
            </div>

            {/* Sales table */}
            <div className="overflow-hidden rounded-2xl border border-[#E1EBEA] bg-white">
                {/* Filters */}
                <div className="flex flex-col gap-3 border-b border-[#E1EBEA] p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="font-semibold text-[#263C3A]">
                            All Transactions
                        </h2>
                        <p className="mt-1 text-xs text-[#829391]">
                            {total} transactions found
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829391]"
                            />
                            <input
                                value={search}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder="Search sales..."
                                className="w-full rounded-xl border border-[#E1EBEA] bg-[#F8FBFB] py-2.5 pl-9 pr-3 text-sm text-[#263C3A] outline-none transition focus:border-[#398C88] sm:w-56"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(e) => handleStatus(e.target.value)}
                            className="rounded-xl border border-[#E1EBEA] bg-[#F8FBFB] px-3 py-2.5 text-sm text-[#263C3A] outline-none focus:border-[#398C88]"
                        >
                            <option value="">All statuses</option>
                            <option value="paid">Paid</option>
                            <option value="refunded">Refunded</option>
                            <option value="cancelled">Cancelled</option>
                        </select>

                        <select
                            value={paymentMethod}
                            onChange={(e) => handlePaymentMethod(e.target.value)}
                            className="rounded-xl border border-[#E1EBEA] bg-[#F8FBFB] px-3 py-2.5 text-sm text-[#263C3A] outline-none focus:border-[#398C88]"
                        >
                            <option value="">All methods</option>
                            <option value="cash">Cash</option>
                            <option value="tpe">TPE</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead className="bg-[#F8FBFB] text-xs uppercase tracking-wide text-[#829391]">
                            <tr>
                                <th className="px-5 py-4 font-semibold">Order</th>
                                <th className="px-5 py-4 font-semibold">Organization</th>
                                <th className="px-5 py-4 font-semibold">Customer</th>
                                <th className="px-5 py-4 font-semibold">Payment</th>
                                <th className="px-5 py-4 font-semibold">Date</th>
                                <th className="px-5 py-4 font-semibold">Status</th>
                                <th className="px-5 py-4 text-right font-semibold">Total</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#E1EBEA]">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-sm text-[#829391]">
                                        Loading transactions...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-sm text-red-500">
                                        {error}
                                    </td>
                                </tr>
                            ) : sales.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-sm text-[#829391]">
                                        No transactions found.
                                    </td>
                                </tr>
                            ) : (
                                sales.map((sale) => (
                                    <tr
                                        key={sale.id}
                                        className="transition hover:bg-[#F8FBFB]"
                                    >
                                        <td className="px-5 py-4">
                                            <span className="font-semibold text-[#398C88]">
                                                {sale.orderNumber}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="font-medium text-[#263C3A]">
                                                {sale.organization?.name ?? "Unknown"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[#71817F]">
                                            {sale.customerName || "Walk-in customer"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="inline-flex items-center gap-2 text-sm capitalize text-[#526461]">
                                                <CreditCard size={15} />
                                                {sale.paymentMethod}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[#71817F]">
                                            {formatDate(sale.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles[sale.status] ??
                                                    "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {sale.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-right font-semibold text-[#263C3A]">
                                            {formatMoney(sale.total)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col gap-3 border-t border-[#E1EBEA] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-[#829391]">
                        Page {page} of {totalPages}
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            disabled={page <= 1 || loading}
                            className="flex items-center gap-1 rounded-lg border border-[#E1EBEA] px-3 py-2 text-sm text-[#526461] transition hover:bg-[#F0F7F8] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>

                        <button
                            onClick={() =>
                                setPage((prev) => Math.min(totalPages, prev + 1))
                            }
                            disabled={page >= totalPages || loading}
                            className="flex items-center gap-1 rounded-lg border border-[#E1EBEA] px-3 py-2 text-sm text-[#526461] transition hover:bg-[#F0F7F8] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SummaryCard({
    title,
    value,
    icon,
    description,
}: {
    title: string;
    value: string;
    icon: React.ReactNode;
    description: string;
}) {
    return (
        <div className="rounded-2xl border border-[#E1EBEA] bg-white p-5">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#71817F]">{title}</p>
                <div className="rounded-xl bg-[#398C88]/10 p-2.5 text-[#398C88]">
                    {icon}
                </div>
            </div>

            <h3 className="mt-4 text-2xl font-bold text-[#263C3A]">
                {value}
            </h3>

            <p className="mt-1 text-xs text-[#829391]">{description}</p>
        </div>
    );
}
