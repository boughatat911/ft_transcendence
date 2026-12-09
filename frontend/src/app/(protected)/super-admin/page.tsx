
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Building2,
    Users,
    TrendingUp,
    ArrowUpRight,
    RefreshCw,
    Ticket,
    MessageSquare,
} from "lucide-react";
import { SuperAdminStats } from "@/types/superuser";
import { OverviewStats } from "@/types/superuser";


const statCards = [
    {
        title: "Total Organizations",
        key: "organizations",
        icon: Building2,
        color: "bg-[var(--primary)]/10 text-[var(--primary)]",
    },
    {
        title: "Total Users",
        key: "users",
        icon: Users,
        color: "bg-[var(--info-muted)] text-[var(--info)]",
    },
    {
        title: "Total Tickets",
        key: "tickets",
        icon: Ticket,
        color: "bg-[var(--success-muted)] text-[var(--success)]",
    },
    {
        title: "Total Messages",
        key: "messages",
        icon: MessageSquare,
        color: "bg-[var(--warning-muted)] text-[var(--warning-foreground)]",
    },
] as const;

export default function SuperAdminOverviewPage() {
    const [stats, setStats] = useState<SuperAdminStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(false);

    useEffect(() => {
        const fetchOverview = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await fetch("/api/super-admin/overview", {
                    method: "GET",
                    credentials: "include",
                });

                if (!response.ok) {
                    throw new Error("Failed to load platform statistics.");
                }

                const data: SuperAdminStats = await response.json();
                setStats(data);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        };
        fetchOverview();
    }, [refresh]);


    console.log(stats);
    const formatNumber = (value: number) =>
        new Intl.NumberFormat("en-US").format(value);

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Page heading */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">
                        Platform Overview
                    </h1>
                    <p className="text-sm text-[var(--muted-foreground)] mt-1">
                        Monitor your SellerFlow platform at a glance.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setRefresh(!refresh);
                    }}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm font-medium text-[var(--primary)] hover:bg-[var(--accent)] disabled:opacity-50 transition"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--destructive)]/30 bg-[var(--destructive)]/10 px-4 py-3 text-sm text-[var(--destructive)]">
                    <span>{error}</span>
                    <button onClick={() => setRefresh(!refresh)} className="font-semibold">
                        Retry
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    const value = card.title === "Total Messages" ? stats?.totalMessages
                        : card.title === "Total Organizations" ? stats?.totalOrganizations
                            : card.title === "Total Tickets" ? stats?.totalTickets :
                                card.title === "Total Users" ? stats?.totalUsers :
                                    0;

                    return (
                        <div
                            key={card.key}
                            className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div
                                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}
                                >
                                    <Icon size={21} />
                                </div>
                                <TrendingUp
                                    size={17}
                                    className="text-[var(--primary)]"
                                />
                            </div>

                            <h2 className="text-3xl font-bold text-[var(--foreground)] mt-1">
                                {loading ? "—" : formatNumber(value ?? 0)}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* Revenue */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                        <TrendingUp size={21} />
                    </div>
                    <div>
                        <p className="text-sm text-[var(--muted-foreground)]">
                            Total Platform Revenue
                        </p>
                        <h2 className="text-2xl font-bold text-[var(--foreground)] mt-1">
                            {loading
                                ? "Loading..."
                                : `${formatNumber(stats?.totalRevenue ?? 0)} MAD`}
                        </h2>
                    </div>
                </div>
            </div>

            {/* Quick actions */}
            <div>
                <h2 className="text-lg font-bold text-[var(--foreground)] mb-4">
                    Quick Access
                </h2>

                <Link
                    href="/super-admin/organizations"
                    className="group flex items-center justify-between bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 hover:border-[var(--primary)] hover:shadow-sm transition"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                            <Building2 size={21} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-[var(--foreground)]">
                                Manage Organizations
                            </h3>
                            <p className="text-sm text-[var(--muted-foreground)] mt-1">
                                View and manage all registered organizations.
                            </p>
                        </div>
                    </div>

                    <ArrowUpRight
                        size={20}
                        className="text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition"
                    />
                </Link>
            </div>
        </div>
    );
}
