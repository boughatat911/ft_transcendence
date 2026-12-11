"use client";

import { useTranslation } from "@/i18n/TranslationContext";

const statKeys = [
    { labelKey: "branding.todaysSales", value: "12.450 MAD" },
    { labelKey: "branding.cashBalance", value: "28.650 MAD" },
    { labelKey: "branding.estimatedProfit", value: "9.210 MAD" },
    { labelKey: "branding.orders", value: "148 MAD" },
];

export default function StatsCards() {
    const { t } = useTranslation();

    return (
        <div className="auth-metrics-card">
            {statKeys.map((stat) => (
                <div
                    key={stat.labelKey}
                    className="metric-row"
                >
                    <span className="metric-label">
                        {t(stat.labelKey)}
                    </span>

                    <span className="metric-value">
                        {stat.value}
                    </span>
                </div>
            ))}
        </div>
    )
}