"use client";

import { useEffect, useState, useCallback } from "react";
import {
    RefreshCw,
    Activity,
    Database,
    Server,
    Clock,
    CheckCircle2,
    XCircle,
    AlertTriangle,
} from "lucide-react";

type ServiceStatus = {
    status: "healthy" | "unhealthy";
    latencyMs?: number;
    error?: string;
};

type HealthData = {
    status: "healthy" | "degraded";
    timestamp: string;
    uptime: {
        ms: number;
        human: string;
        since: string;
    };
    services: {
        api: ServiceStatus;
        database: ServiceStatus;
    };
};

function StatusBadge({ status }: { status: "healthy" | "unhealthy" | "degraded" }) {
    const config = {
        healthy: {
            label: "Operational",
            icon: CheckCircle2,
            bg: "bg-[var(--success-muted,#dcfce7)]",
            text: "text-[var(--success,#16a34a)]",
            dot: "bg-[var(--success,#16a34a)]",
        },
        degraded: {
            label: "Degraded",
            icon: AlertTriangle,
            bg: "bg-[var(--warning-muted,#fef3c7)]",
            text: "text-[var(--warning-foreground,#d97706)]",
            dot: "bg-[var(--warning-foreground,#d97706)]",
        },
        unhealthy: {
            label: "Down",
            icon: XCircle,
            bg: "bg-[var(--destructive)]/10",
            text: "text-[var(--destructive)]",
            dot: "bg-[var(--destructive)]",
        },
    }[status];

    const Icon = config.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text}`}
        >
            <Icon size={13} />
            {config.label}
        </span>
    );
}

export default function PageStatusPage() {
    const [health, setHealth] = useState<HealthData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [lastChecked, setLastChecked] = useState<Date | null>(null);

    const fetchHealth = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const res = await fetch("/api/super-admin/health", {
                credentials: "include",
            });

            if (!res.ok) {
                throw new Error(`Health check failed (${res.status})`);
            }

            const data: HealthData = await res.json();
            setHealth(data);
            setLastChecked(new Date());
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to fetch health status."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchHealth();
        const interval = setInterval(fetchHealth, 30_000);
        return () => clearInterval(interval);
    }, [fetchHealth]);

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "medium",
        });

    const services = [
        {
            name: "API Server",
            icon: Server,
            service: health?.services.api,
            description: "NestJS backend application",
            color: "bg-[var(--primary)]/10 text-[var(--primary)]",
        },
        {
            name: "PostgreSQL Database",
            icon: Database,
            service: health?.services.database,
            description: "Primary data store",
            color: "bg-[var(--info-muted)] text-[var(--info)]",
        },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">
                        Page Status
                    </h1>
                    <p className="text-sm text-[var(--muted-foreground)] mt-1">
                        Real-time platform health and service monitoring.
                    </p>
                </div>

                <button
                    onClick={fetchHealth}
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
                    <button onClick={fetchHealth} className="font-semibold">
                        Retry
                    </button>
                </div>
            )}

            {/* Overall Status */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                            <Activity size={24} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-[var(--foreground)]">
                                System Health
                            </h2>
                            <p className="text-sm text-[var(--muted-foreground)]">
                                Overall platform status
                            </p>
                        </div>
                    </div>

                    {health && <StatusBadge status={health.status} />}
                    {loading && !health && (
                        <span className="text-sm text-[var(--muted-foreground)]">
                            Checking...
                        </span>
                    )}
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {/* Uptime */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--success-muted,#dcfce7)] text-[var(--success,#16a34a)] flex items-center justify-center">
                            <Clock size={19} />
                        </div>
                        <p className="text-sm text-[var(--muted-foreground)]">
                            Uptime
                        </p>
                    </div>
                    <p className="text-2xl font-bold text-[var(--foreground)]">
                        {loading && !health
                            ? "—"
                            : health?.uptime.human ?? "—"}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                        {health
                            ? `Since ${formatTime(health.uptime.since)}`
                            : ""}
                    </p>
                </div>

                {/* Last Check */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--info-muted)] text-[var(--info)] flex items-center justify-center">
                            <RefreshCw size={19} />
                        </div>
                        <p className="text-sm text-[var(--muted-foreground)]">
                            Last Health Check
                        </p>
                    </div>
                    <p className="text-2xl font-bold text-[var(--foreground)]">
                        {lastChecked
                            ? lastChecked.toLocaleTimeString("en-US", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  second: "2-digit",
                              })
                            : "—"}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                        Auto-refresh every 30s
                    </p>
                </div>

                {/* DB Latency */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--warning-muted,#fef3c7)] text-[var(--warning-foreground,#d97706)] flex items-center justify-center">
                            <Database size={19} />
                        </div>
                        <p className="text-sm text-[var(--muted-foreground)]">
                            DB Latency
                        </p>
                    </div>
                    <p className="text-2xl font-bold text-[var(--foreground)]">
                        {health?.services.database.latencyMs != null
                            ? `${health.services.database.latencyMs}ms`
                            : "—"}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                        PostgreSQL response time
                    </p>
                </div>
            </div>

            {/* Service Details */}
            <div>
                <h2 className="text-lg font-bold text-[var(--foreground)] mb-4">
                    Services
                </h2>

                <div className="space-y-4">
                    {services.map((svc) => {
                        const Icon = svc.icon;
                        const status = svc.service?.status ?? "unhealthy";

                        return (
                            <div
                                key={svc.name}
                                className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm"
                            >
                                <div className="flex items-center justify-between flex-wrap gap-4">
                                    <div className="flex items-center gap-4">
                                        <div
                                            className={`w-11 h-11 rounded-xl flex items-center justify-center ${svc.color}`}
                                        >
                                            <Icon size={21} />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-[var(--foreground)]">
                                                {svc.name}
                                            </h3>
                                            <p className="text-sm text-[var(--muted-foreground)]">
                                                {svc.description}
                                            </p>
                                        </div>
                                    </div>

                                    {health ? (
                                        <StatusBadge status={status} />
                                    ) : loading ? (
                                        <span className="text-xs text-[var(--muted-foreground)]">
                                            Checking...
                                        </span>
                                    ) : null}
                                </div>

                                {svc.service?.error && (
                                    <div className="mt-3 px-4 py-2 rounded-lg bg-[var(--destructive)]/5 text-sm text-[var(--destructive)]">
                                        {svc.service.error}
                                    </div>
                                )}

                                {svc.service?.latencyMs != null && (
                                    <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                                        Response time: {svc.service.latencyMs}ms
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
