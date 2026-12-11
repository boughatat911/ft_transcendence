'use client';

import { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Activity, Database, Server, Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { useTranslation } from '@/i18n/TranslationContext';

type ServiceStatus = {
    status: 'healthy' | 'unhealthy';
    latencyMs?: number;
    error?: string;
};

type HealthData = {
    status: 'healthy' | 'degraded';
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

function StatusBadge({ status }: { status: 'healthy' | 'unhealthy' | 'degraded' }) {
    const { t } = useTranslation();
    const config = {
        healthy: {
            label: t('super.operational'),
            icon: CheckCircle2,
            bg: 'bg-[var(--success-muted,#dcfce7)]',
            text: 'text-[var(--success,#16a34a)]',
            dot: 'bg-[var(--success,#16a34a)]'
        },
        degraded: {
            label: t('super.degraded'),
            icon: AlertTriangle,
            bg: 'bg-[var(--warning-muted,#fef3c7)]',
            text: 'text-[var(--warning-foreground,#d97706)]',
            dot: 'bg-[var(--warning-foreground,#d97706)]'
        },
        unhealthy: {
            label: t('super.down'),
            icon: XCircle,
            bg: 'bg-[var(--destructive)]/10',
            text: 'text-[var(--destructive)]',
            dot: 'bg-[var(--destructive)]'
        }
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
    const { t, locale } = useTranslation();
    const intlLocale = locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : 'en-US';
    const [health, setHealth] = useState<HealthData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [lastChecked, setLastChecked] = useState<Date | null>(null);

    const fetchHealth = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const res = await fetch('/api/super-admin/health', {
                credentials: 'include'
            });

            if (!res.ok) {
                throw new Error(t('super.healthCheckFailed', { status: res.status }));
            }

            const data: HealthData = await res.json();
            setHealth(data);
            setLastChecked(new Date());
        } catch (err) {
            setError(err instanceof Error ? err.message : t('super.failedFetchHealth'));
        } finally {
            setLoading(false);
        }
    }, [t]);

    useEffect(() => {
        fetchHealth();
        const interval = setInterval(fetchHealth, 30_000);
        return () => clearInterval(interval);
    }, [fetchHealth]);

    const formatTime = (iso: string) =>
        new Date(iso).toLocaleString(intlLocale, {
            dateStyle: 'medium',
            timeStyle: 'medium'
        });

    const services = [
        {
            name: t('super.apiServer'),
            icon: Server,
            service: health?.services.api,
            description: t('super.apiServerDesc'),
            color: 'bg-[var(--primary)]/10 text-[var(--primary)]'
        },
        {
            name: t('super.postgresDatabase'),
            icon: Database,
            service: health?.services.database,
            description: t('super.postgresDatabaseDesc'),
            color: 'bg-[var(--info-muted)] text-[var(--info)]'
        }
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">{t('super.pageStatus')}</h1>
                    <p className="text-sm text-[var(--muted-foreground)] mt-1">
                        {t('super.statusSubtitle')}
                    </p>
                </div>

                <button
                    onClick={fetchHealth}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm font-medium text-[var(--primary)] hover:bg-[var(--accent)] disabled:opacity-50 transition"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    {t('super.refresh')}
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--destructive)]/30 bg-[var(--destructive)]/10 px-4 py-3 text-sm text-[var(--destructive)]">
                    <span>{error}</span>
                    <button onClick={fetchHealth} className="font-semibold">
                        {t('super.retry')}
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
                            <h2 className="text-lg font-bold text-[var(--foreground)]">{t('super.systemHealth')}</h2>
                            <p className="text-sm text-[var(--muted-foreground)]">{t('super.overallPlatformStatus')}</p>
                        </div>
                    </div>

                    {health && <StatusBadge status={health.status} />}
                    {loading && !health && <span className="text-sm text-[var(--muted-foreground)]">{t('super.checking')}</span>}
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
                        <p className="text-sm text-[var(--muted-foreground)]">{t('super.uptime')}</p>
                    </div>
                    <p className="text-2xl font-bold text-[var(--foreground)]">
                        {loading && !health ? ' ' : health?.uptime.human ?? ' '}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                        {health ? t('super.sinceDate', { date: formatTime(health.uptime.since) }) : ''}
                    </p>
                </div>

                {/* Last Check */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--info-muted)] text-[var(--info)] flex items-center justify-center">
                            <RefreshCw size={19} />
                        </div>
                        <p className="text-sm text-[var(--muted-foreground)]">{t('super.lastHealthCheck')}</p>
                    </div>
                    <p className="text-2xl font-bold text-[var(--foreground)]">
                        {lastChecked
                            ? lastChecked.toLocaleTimeString(intlLocale, {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit'
                              })
                            : ' '}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">{t('super.autoRefresh30s')}</p>
                </div>

                {/* DB Latency */}
                <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--warning-muted,#fef3c7)] text-[var(--warning-foreground,#d97706)] flex items-center justify-center">
                            <Database size={19} />
                        </div>
                        <p className="text-sm text-[var(--muted-foreground)]">{t('super.dbLatency')}</p>
                    </div>
                    <p className="text-2xl font-bold text-[var(--foreground)]">
                        {health?.services.database.latencyMs != null ? `${health.services.database.latencyMs}ms` : ' '}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">{t('super.postgresResponseTime')}</p>
                </div>
            </div>

            {/* Service Details */}
            <div>
                <h2 className="text-lg font-bold text-[var(--foreground)] mb-4">{t('super.servicesTitle')}</h2>

                <div className="space-y-4">
                    {services.map((svc) => {
                        const Icon = svc.icon;
                        const status = svc.service?.status ?? 'unhealthy';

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
                                            <h3 className="font-semibold text-[var(--foreground)]">{svc.name}</h3>
                                            <p className="text-sm text-[var(--muted-foreground)]">{svc.description}</p>
                                        </div>
                                    </div>

                                    {health ? (
                                        <StatusBadge status={status} />
                                    ) : loading ? (
                                        <span className="text-xs text-[var(--muted-foreground)]">{t('super.checking')}</span>
                                    ) : null}
                                </div>

                                {svc.service?.error && (
                                    <div className="mt-3 px-4 py-2 rounded-lg bg-[var(--destructive)]/5 text-sm text-[var(--destructive)]">
                                        {svc.service.error}
                                    </div>
                                )}

                                {svc.service?.latencyMs != null && (
                                    <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                                        {t('super.responseTimeMs', { ms: svc.service.latencyMs })}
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
