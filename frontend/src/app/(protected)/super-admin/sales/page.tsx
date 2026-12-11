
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
import { useTranslation } from "@/i18n/TranslationContext";

const STATUS_LABEL_KEYS: Record<string, string> = {
    paid: "common.paid",
    refunded: "sales.refunded",
    cancelled: "purchases.cancelled",
};

const PAYMENT_LABEL_KEYS: Record<string, string> = {
    cash: "sales.cash",
    tpe: "super.paymentTpe",
};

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


const statusStyles: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-700",
    refunded: "bg-amber-50 text-amber-700",
    cancelled: "bg-red-50 text-red-700",
};

export default function PlatformSalesPage() {
    const { t, locale } = useTranslation();
    const intlLocale = locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : 'en-GB';
    const formatMoney = (amount: number) =>
        new Intl.NumberFormat(intlLocale, {
            style: "currency",
            currency: "MAD",
            maximumFractionDigits: 2,
        }).format(amount);
    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString(intlLocale, {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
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
                throw new Error(t("super.failedFetchSales"));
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
                    : t("super.somethingWentWrong")
            );
        } finally {
            setLoading(false);
        }
    }, [apiCall, page, search, status, paymentMethod, t]);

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
                        {t('super.platformSales')}
                    </h1>
                    <p className="mt-1 text-sm text-[#829391]">
                        {t('super.salesSubtitle')}
                    </p>
                </div>

                <button
                    onClick={fetchSales}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[#E1EBEA] bg-white px-4 py-2.5 text-sm font-medium text-[#398C88] transition hover:bg-[#F0F7F8] disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    {t('super.refresh')}
                </button>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <SummaryCard
                    title={t('sales.totalSales')}
                    value={summary.totalSales.toLocaleString()}
                    icon={<ShoppingCart size={21} />}
                    description={t('superAdmin.acrossAllOrganizations')}
                />

                <SummaryCard
                    title={t('super.paidSales')}
                    value={summary.paidSales.toLocaleString()}
                    icon={<Receipt size={21} />}
                    description={t('super.paidSalesDesc')}
                />

                <SummaryCard
                    title={t('super.totalRevenue')}
                    value={formatMoney(summary.totalRevenue)}
                    icon={<TrendingUp size={21} />}
                    description={t('super.revenueFromPaidSales')}
                />
            </div>

            {/* Sales table */}
            <div className="overflow-hidden rounded-2xl border border-[#E1EBEA] bg-white">
                {/* Filters */}
                <div className="flex flex-col gap-3 border-b border-[#E1EBEA] p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="font-semibold text-[#263C3A]">
                            {t('super.allTransactions')}
                        </h2>
                        <p className="mt-1 text-xs text-[#829391]">
                            {t('super.transactionsFound', { count: total })}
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
                                placeholder={t('super.searchSalesPlaceholder')}
                                className="w-full rounded-xl border border-[#E1EBEA] bg-[#F8FBFB] py-2.5 pl-9 pr-3 text-sm text-[#263C3A] outline-none transition focus:border-[#398C88] sm:w-56"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(e) => handleStatus(e.target.value)}
                            className="rounded-xl border border-[#E1EBEA] bg-[#F8FBFB] px-3 py-2.5 text-sm text-[#263C3A] outline-none focus:border-[#398C88]"
                        >
                            <option value="">{t('sales.allStatuses')}</option>
                            <option value="paid">{t('common.paid')}</option>
                            <option value="refunded">{t('sales.refunded')}</option>
                            <option value="cancelled">{t('purchases.cancelled')}</option>
                        </select>

                        <select
                            value={paymentMethod}
                            onChange={(e) => handlePaymentMethod(e.target.value)}
                            className="rounded-xl border border-[#E1EBEA] bg-[#F8FBFB] px-3 py-2.5 text-sm text-[#263C3A] outline-none focus:border-[#398C88]"
                        >
                            <option value="">{t('super.allMethods')}</option>
                            <option value="cash">{t('sales.cash')}</option>
                            <option value="tpe">{t('super.paymentTpe')}</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead className="bg-[#F8FBFB] text-xs uppercase tracking-wide text-[#829391]">
                            <tr>
                                <th className="px-5 py-4 font-semibold">{t('sales.order')}</th>
                                <th className="px-5 py-4 font-semibold">{t('super.organizationColumn')}</th>
                                <th className="px-5 py-4 font-semibold">{t('sales.customer')}</th>
                                <th className="px-5 py-4 font-semibold">{t('sales.payment')}</th>
                                <th className="px-5 py-4 font-semibold">{t('common.date')}</th>
                                <th className="px-5 py-4 font-semibold">{t('common.status')}</th>
                                <th className="px-5 py-4 text-right font-semibold">{t('common.total')}</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#E1EBEA]">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-sm text-[#829391]">
                                        {t('super.loadingTransactions')}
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
                                        {t('super.noTransactionsFound')}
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
                                                {sale.organization?.name ?? t('super.unknownOrganization')}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[#71817F]">
                                            {sale.customerName || t('super.walkInCustomer')}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="inline-flex items-center gap-2 text-sm capitalize text-[#526461]">
                                                <CreditCard size={15} />
                                                {PAYMENT_LABEL_KEYS[sale.paymentMethod] ? t(PAYMENT_LABEL_KEYS[sale.paymentMethod]) : sale.paymentMethod}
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
                                                {STATUS_LABEL_KEYS[sale.status] ? t(STATUS_LABEL_KEYS[sale.status]) : sale.status}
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
                        {t('super.pageOf', { page, total: totalPages })}
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            disabled={page <= 1 || loading}
                            className="flex items-center gap-1 rounded-lg border border-[#E1EBEA] px-3 py-2 text-sm text-[#526461] transition hover:bg-[#F0F7F8] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={16} />
                            {t('common.previous')}
                        </button>

                        <button
                            onClick={() =>
                                setPage((prev) => Math.min(totalPages, prev + 1))
                            }
                            disabled={page >= totalPages || loading}
                            className="flex items-center gap-1 rounded-lg border border-[#E1EBEA] px-3 py-2 text-sm text-[#526461] transition hover:bg-[#F0F7F8] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            {t('common.next')}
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
