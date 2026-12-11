"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import {
    Activity as ActivityIcon,
    ShoppingCart,
    Package,
    Boxes,
    Receipt,
    Users,
    Wallet,
    Clock3,
    RefreshCw,
    AlertCircle,
} from "lucide-react";
import { Activity } from '@/types/dashboard'
import { useApiCall } from "@/lib/APICall";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import { useTranslation } from "@/i18n/TranslationContext";
import { translateActivity, translateActivityType, translatePayment } from "@/i18n/display";

export default function RecentActivities() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const ApiCall = useApiCall();
    const [Refresh, setRefresh] = useState(false);
    const { toast } = useToast();
    const { t } = useTranslation();
    useEffect(() => {
        async function getActivity() {
            setRefresh(false);
            try {
                setError("");
                const response = await ApiCall(
                    "/api/recent-activities",
                    {
                        method: "GET",
                        credentials: "include",
                        headers: {
                            "Content-type": "application/json",
                        },
                    }
                );

                if (!response.ok) {
                    throw new Error(t("misc.failedFetchActivities"));
                }

                const data: Activity[] = await response.json();
                setActivities(data);
            } catch {
                toast(t("misc.unableLoadActivities"), "error");
                setError(t("misc.unableLoadActivitiesRetry"));
            } finally {
                setLoading(false);
            }
        }
        getActivity();
    }, [Refresh]);

    const getRelativeTime = (date: string) => {
        const diff = Math.max(
            0,
            Math.floor((Date.now() - new Date(date).getTime()) / 1000)
        );

        if (diff < 60) return t("common.justNow");

        const minutes = Math.floor(diff / 60);
        if (minutes < 60) return t("common.minutesAgo", { count: minutes });

        const hours = Math.floor(minutes / 60);
        if (hours < 24) return t("common.hoursAgo", { count: hours });

        const days = Math.floor(hours / 24);
        if (days < 30) return t("common.daysAgo", { count: days });

        return new Date(date).toLocaleDateString();
    };

    const getActivityIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case "sale":
                return <ShoppingCart size={19} />;

            case "product":
                return <Package size={19} />;

            case "stock":
                return <Boxes size={19} />;

            case "purchase":
                return <Receipt size={19} />;

            case "expense":
                return <Wallet size={19} />;

            case "employee":
                return <Users size={19} />;

            default:
                return <ActivityIcon size={19} />;
        }
    };

    const getActivityColor = (type: string) => {
        switch (type.toLowerCase()) {
            case "sale":
                return "bg-green-50 text-green-600";

            case "product":
                return "bg-blue-50 text-blue-600";

            case "stock":
                return "bg-orange-50 text-orange-600";

            case "purchase":
                return "bg-purple-50 text-purple-600";

            case "expense":
                return "bg-red-50 text-red-600";

            case "employee":
                return "bg-indigo-50 text-indigo-600";

            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    return (

        <div className="w-full h-full min-h-0 p-5 md:p-7 overflow-y-auto">
            <Link href={'/dashboard'}
                // onClick={() => router.push("/dashboard")}
                className="mb-5 flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-[#4f39f6]"
            >
                <ArrowLeft size={17} />
                {t("misc.backToDashboard")}
            </Link>
            <div className="mx-auto max-w-5xl">
                {/* Header */}
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {t("misc.recentActivities")}
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            {t("misc.recentActivitiesSub")}
                        </p>
                    </div>

                    <button
                        onClick={() => { setRefresh(true) }}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        {t("common.refresh")}
                    </button>
                </div>

                {/* Summary */}
                <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
                    <p className="text-sm text-gray-500">{t("misc.totalActivitiesLoaded")}</p>
                    <p className="mt-1 text-2xl font-bold text-gray-900">
                        {activities.length}
                    </p>
                </div>

                {/* Loading */}
                {loading && activities.length === 0 && (
                    <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                        <BouncingDots className="w-16 text-indigo-600 mx-auto" />
                        <p className="mt-3 text-sm text-gray-500">
                            {t("misc.loadingActivities")}
                        </p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {/* Empty state */}
                {!loading && !error && activities.length === 0 && (
                    <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
                        <ActivityIcon size={36} className="mx-auto text-gray-300" />
                        <h3 className="mt-4 font-semibold text-gray-800">
                            {t("misc.noActivitiesYet")}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {t("misc.noActivitiesDesc")}
                        </p>
                    </div>
                )}

                {/* Activity list */}
                <div className="space-y-3">
                    {activities.map((item) => (
                        <div
                            key={item.id}
                            className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-shadow hover:shadow-sm md:p-5"
                        >
                            {/* Icon */}
                            <div
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${getActivityColor(item.type)}`}
                            >
                                {getActivityIcon(item.type)}
                            </div>

                            {/* Content */}
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize text-gray-600">
                                        {(() => { switch (item.type.toLowerCase()) { case "product": return t("misc.activityProduct"); case "stock": return t("misc.activityStock"); case "purchase": return t("misc.activityPurchase"); case "expense": return t("misc.activityExpense"); case "employee": return t("misc.activityEmployee"); default: return translateActivityType(item.type, t); } })()}
                                    </span>

                                    <span className="flex items-center gap-1 text-xs text-gray-400">
                                        <Clock3 size={13} />
                                        {getRelativeTime(item.created_at)}
                                    </span>
                                </div>

                                <p className="mt-2 text-sm font-medium text-gray-800">
                                    {translateActivity(item.type, item.description, t)}
                                </p>

                                <p className="mt-2 text-xs text-gray-500">
                                    {t("misc.performedBy")}{" "}
                                    <span className="font-medium text-gray-700">
                                        {item.user?.FullName ?? t("dashboard.unknownUser")}
                                    </span>
                                </p>

                                {/* Sale metadata */}
                                {item.type === "sale" && item.metadata && (
                                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-500">
                                        {item.metadata.orderNumber && (
                                            <span>{t("misc.orderNumber", { number: item.metadata.orderNumber })}</span>
                                        )}

                                        {item.metadata.total != null && (
                                            <span className="font-semibold text-green-600">
                                                {Number(item.metadata.total).toLocaleString()} MAD
                                            </span>
                                        )}

                                        {item.metadata.paymentMethod && (
                                            <span className="capitalize">
                                                {translatePayment(item.metadata.paymentMethod, t)}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );
}
