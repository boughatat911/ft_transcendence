"use client";

import type { ReactNode } from "react";
import { useTranslation } from "@/i18n/TranslationContext";

export type StatusVariant = "paid" | "refunded" | "neutral" | "gray";

const badgeStyles: Record<StatusVariant, { bg: string; text: string; labelKey: string }> = {
  paid: { bg: "bg-emerald-50", text: "text-emerald-700", labelKey: "common.paid" },
  refunded: { bg: "bg-red-50", text: "text-red-700", labelKey: "sales.refunded" },
  neutral: { bg: "bg-slate-100", text: "text-slate-600", labelKey: "" },
  gray: { bg: "bg-slate-100", text: "text-slate-600", labelKey: "" },
};

export type StatusBadgeProps = {
  status: string;
  label?: string;
  showDot?: boolean;
  className?: string;
  icon?: ReactNode;
};

export default function StatusBadge({
  status,
  label,
  showDot = true,
  className = "",
  icon,
}: StatusBadgeProps) {
  const { t } = useTranslation();
  const normalizedKey = status.toLowerCase() as StatusVariant;
  const config = badgeStyles[normalizedKey] || badgeStyles.neutral;
  const displayText = label ?? (config.labelKey ? t(config.labelKey) : status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap ${config.bg} ${config.text} ${className}`}
    >
      {showDot && !icon && (
        <span className="h-1.5 w-1.5 rounded-full bg-current shrink-0" />
      )}
      {icon}
      {displayText}
    </span>
  );
}
