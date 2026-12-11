import { Eye, ChevronLeft, ChevronRight } from "lucide-react";
import StatusBadge from "./StatusBadge";
import EmployeeAvatar from "./EmployeeAvatar";
import { useTranslation, useLocale } from "@/i18n/TranslationContext";
import { translateCustomer, translatePayment } from "@/i18n/display";
import {
  Table as ShadcnTable,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import type { Order } from "./types";

export type TableProps = {
  orders: Order[];
  totalOrders?: number;
  currentPage?: number;
  totalPages?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onViewOrder?: (order: Order) => void;
  className?: string;
};

export default function Table({
  orders,
  totalOrders = orders.length,
  currentPage = 1,
  pageSize = 5,
  totalPages = Math.max(1, Math.ceil(totalOrders / pageSize)),
  onPageChange,
  onViewOrder,
  className = "",
}: TableProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const localeMap: Record<string, string> = { en: 'en-US', fr: 'fr-FR', es: 'es-ES' };
  const intlLocale = localeMap[locale] || 'en-US';
  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(startIndex + orders.length - 1, totalOrders);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("…");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push("…");
      if (!pages.includes(totalPages)) pages.push(totalPages);
    }
    return pages;
  };

  const handleView = (order: Order) => onViewOrder?.(order);
  const handlePageChange = (page: number) => onPageChange?.(page);


  return (
    <div className={`w-full ${className}`}>
      <ShadcnTable className="border-collapse text-[13px] text-left">
        <TableHeader className="border-b border-slate-200 bg-slate-50">
          <TableRow className="border-b border-slate-200 hover:bg-transparent">
            <TableHead className="py-2.5 pl-[18px] pr-3.5 text-[11px] font-semibold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap h-auto">
              {t("sales.orderColumn")}
            </TableHead>
            <TableHead className="py-2.5 px-3.5 text-[11px] font-semibold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap h-auto">
              {t("sales.customer")}
            </TableHead>
            <TableHead className="py-2.5 px-3.5 text-[11px] font-semibold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap h-auto">
              {t("sales.date")}
            </TableHead>
            <TableHead className="py-2.5 px-3.5 text-[11px] font-semibold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap h-auto">
              {t("sales.employee")}
            </TableHead>
            <TableHead className="py-2.5 px-3.5 text-[11px] font-semibold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap h-auto">
              {t("sales.payment")}
            </TableHead>
            <TableHead className="py-2.5 px-3.5 text-right text-[11px] font-semibold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap h-auto">
              {t("sales.total")}
            </TableHead>
            <TableHead className="py-2.5 px-3.5 text-[11px] font-semibold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap h-auto">
              {t("sales.status")}
            </TableHead>
            <TableHead className="py-2.5 pl-3.5 pr-[18px] text-right text-[11px] font-semibold uppercase tracking-[0.03em] text-slate-500 whitespace-nowrap h-auto">
              <span className="sr-only">{t("common.actions")}</span>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody className="divide-y divide-slate-100 bg-white">
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="py-12 text-center text-[13px] text-slate-500">
                {t("sales.noOrders")}
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => {
              const isRefunded = order.status.toLowerCase() === "refunded" || order.total < 0;
              const formattedAmount = isRefunded
                ? `−${Math.abs(order.total).toLocaleString(intlLocale)}`
                : order.total.toLocaleString(intlLocale);

              return (
                <TableRow
                  key={order.id}
                  className="hover:bg-slate-50/80 transition-colors border-b border-slate-100 last:border-b-0"
                >
                  <TableCell className="py-3 pl-[18px] pr-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleView(order)}
                      className="font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                    >
                      {order.id}
                    </button>
                  </TableCell>
                  <TableCell className="py-3 px-3.5 whitespace-nowrap font-medium text-slate-800">
                    {translateCustomer(order.customer, t)}
                  </TableCell>
                  <TableCell className="py-3 px-3.5 whitespace-nowrap text-slate-500">
                    {new Date(order.date).toLocaleString(intlLocale, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell className="py-3 px-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <EmployeeAvatar name={order.employee.name} initials={order.employee.initials} color={order.employee.color} profilePicture={order.employee.profilePicture} />
                      <span className="font-medium text-slate-700">
                        {order.employee.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 px-3.5 whitespace-nowrap">
                    <StatusBadge status="neutral" label={translatePayment(order.payment, t)} showDot={false} />
                  </TableCell>
                  <TableCell className="py-3 px-3.5 text-right whitespace-nowrap">
                    <span className={`font-semibold tabular-nums ${isRefunded ? "text-red-600" : "text-slate-800"}`}>
                      {formattedAmount}
                    </span>
                    {order.currency && (
                      <span className="ml-1 text-xs text-slate-500">{order.currency}</span>
                    )}
                  </TableCell>
                  <TableCell className="py-3 px-3.5 whitespace-nowrap">
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="py-3 pl-3.5 pr-[18px] text-right whitespace-nowrap">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleView(order)}
                        className="flex h-7 w-7 items-center justify-center rounded-[7px] border border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-700 hover:bg-slate-50 shadow-sm transition-colors cursor-pointer"
                        aria-label={`${t("caisseSales.orderDetails")} ${order.id}`}
                        title={t("caisseSales.orderDetails")}
                      >
                        <Eye className="h-3.5 w-3.5 stroke-[1.9]" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </ShadcnTable>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-[18px] py-3 text-[12.5px] text-slate-500">
        <span>
          {orders.length > 0 ? (
            <>
              {t("sales.showingOrders", { start: String(startIndex), end: String(endIndex), total: totalOrders.toLocaleString(intlLocale) })}
            </>
          ) : (
            t("sales.showingZeroOrders")
          )}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => handlePageChange(currentPage - 1)}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm transition-colors"
            aria-label={t("caisseSales.previous")}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {getPageNumbers().map((page, idx) => {
            if (page === "…") {
              return (
                <span key={`ellipsis-${idx}`} className="flex h-[30px] w-[30px] items-center justify-center text-slate-400">
                  …
                </span>
              );
            }

            const pageNum = Number(page);
            const isActive = pageNum === currentPage;

            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => handlePageChange(pageNum)}
                className={`flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border text-[12.5px] font-semibold cursor-pointer transition-colors ${
                  isActive
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm transition-colors"
            aria-label={t("caisseSales.next")}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
