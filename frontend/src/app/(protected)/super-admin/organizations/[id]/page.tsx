
"use client";

import { useApiCall } from "@/lib/APICall";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
    ArrowLeft,
    Building2,
    Users,
    Package,
    ShoppingCart,
    TrendingUp,
    MapPin,
    Phone,
    Mail,
    CalendarDays,
    RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/i18n/TranslationContext";

type OrganizationDetails = {
    id: number;
    name: string | null;
    city: string | null;
    address: string | null;
    phoneNumber: string | null;
    createdAt: string;
    owner: {
        id: number;
        name: string | null;
        email: string;
    } | null;
    stats: {
        employees: number;
        products: number;
        sales: number;
        revenue: number;
    };
};

export default function OrganizationDetailsPage() {
    const { t, locale } = useTranslation();
    const intlLocale = locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : 'en-US';
    const apiCall = useApiCall();
    const params = useParams();
    const router = useRouter();

    const id = params.id as string;

    const [organization, setOrganization] =
        useState<OrganizationDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchOrganization = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiCall(
                `/api/super-admin/organizations/${id}`,
                {
                    method: "GET",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error(t("super.failedFetchOrgDetails"));
            }

            const data: OrganizationDetails = await response.json();
            setOrganization(data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : t("super.somethingWentWrong")
            );
        } finally {
            setLoading(false);
        }
    }, [apiCall, id, t]);

    useEffect(() => {
        fetchOrganization();
    }, [fetchOrganization]);

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString(intlLocale, {
            year: "numeric",
            month: "long",
            day: "numeric",
        });

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center text-[var(--muted-foreground)]">
                <RefreshCw size={20} className="animate-spin mr-3" />
                {t('super.loadingOrganization')}
            </div>
        );
    }

    if (error || !organization) {
        return (
            <div className="max-w-7xl mx-auto space-y-5">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-sm text-[var(--primary)] hover:opacity-80 transition"
                >
                    <ArrowLeft size={17} />
                    {t('super.backToOrganizations')}
                </button>

                <div className="bg-[var(--card)] border border-[var(--destructive)]/30 rounded-2xl p-6">
                    <p className="text-sm text-[var(--destructive)]">
                        {error || t('super.organizationNotFound')}
                    </p>
                    <button
                        onClick={fetchOrganization}
                        className="mt-3 text-sm font-semibold text-[var(--primary)]"
                    >
                        {t('common.retry')}
                    </button>
                </div>
            </div>
        );
    }

    const stats = [
        {
            label: t('employees.title'),
            value: organization.stats.employees,
            icon: Users,
            color: "bg-[var(--info-muted)] text-[var(--info)]",
        },
        {
            label: t('common.products'),
            value: organization.stats.products,
            icon: Package,
            color: "bg-[var(--accent)] text-[var(--accent-foreground)]",
        },
        {
            label: t('sales.totalSales'),
            value: organization.stats.sales,
            icon: ShoppingCart,
            color: "bg-[var(--warning-muted)] text-[var(--warning-foreground)]",
        },
        {
            label: t('super.revenueLabel'),
            value: `${organization.stats.revenue.toLocaleString(intlLocale)} MAD`,
            icon: TrendingUp,
            color: "bg-[var(--success-muted)] text-[var(--success)]",
        },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-7">
            {/* Header */}
            <div className="space-y-3">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--primary)] transition"
                >
                    <ArrowLeft size={17} />
                    {t('super.backToOrganizations')}
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                            <Building2 size={27} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-[var(--foreground)]">
                                {organization.name || t('super.unnamedOrganization')}
                            </h1>
                            <p className="text-sm text-[var(--muted-foreground)] mt-1">
                                {t('super.organizationIdLabel', { id: organization.id })}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={fetchOrganization}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm font-medium text-[var(--primary)] hover:bg-[var(--accent)] transition"
                    >
                        <RefreshCw size={16} />
                        {t('super.refresh')}
                    </button>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm"
                        >
                            <div
                                className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.color}`}
                            >
                                <Icon size={21} />
                            </div>

                            <p className="text-sm text-[var(--muted-foreground)] mt-5">
                                {stat.label}
                            </p>
                            <h2 className="text-2xl font-bold text-[var(--foreground)] mt-1">
                                {stat.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* Organization information */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
                    <h2 className="font-bold text-[var(--card-foreground)] mb-5">
                        {t('super.organizationInfo')}
                    </h2>

                    <div className="space-y-5">
                        <div className="flex items-start gap-3">
                            <MapPin
                                size={18}
                                className="text-[var(--primary)] mt-0.5"
                            />
                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">
                                    {t('super.locationColumn')}
                                </p>
                                <p className="text-sm font-medium text-[var(--foreground)] mt-1">
                                    {organization.city || t('super.notProvided')}
                                </p>
                                {organization.address && (
                                    <p className="text-sm text-[var(--muted-foreground)] mt-1">
                                        {organization.address}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Phone
                                size={18}
                                className="text-[var(--primary)] mt-0.5"
                            />
                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">
                                    {t('super.phoneNumberLabel')}
                                </p>
                                <p className="text-sm font-medium text-[var(--foreground)] mt-1">
                                    {organization.phoneNumber || t('super.notProvided')}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <CalendarDays
                                size={18}
                                className="text-[var(--primary)] mt-0.5"
                            />
                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">
                                    {t('super.registrationDate')}
                                </p>
                                <p className="text-sm font-medium text-[var(--foreground)] mt-1">
                                    {formatDate(organization.createdAt)}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Owner */}
                <section className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
                    <h2 className="font-bold text-[var(--card-foreground)] mb-5">
                        {t('super.organizationOwner')}
                    </h2>

                    {organization.owner ? (
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center font-bold">
                                {organization.owner.name?.charAt(0).toUpperCase() || "?"}
                            </div>

                            <div className="min-w-0">
                                <Link
                                    href={`/super-admin/users/${organization.owner.id}`}
                                    className="font-semibold text-[var(--foreground)] transition-colors hover:text-[var(--primary)]"
                                >
                                    {organization.owner.name || t('super.unnamedOwner')}
                                </Link>

                                <p className="text-sm text-[var(--muted-foreground)] mt-1 flex items-center gap-2 break-all">
                                    <Mail size={14} className="shrink-0" />
                                    {organization.owner.email}
                                </p>

                                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                    {t('super.userIdHashLabel', { id: organization.owner.id })}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-[var(--muted-foreground)]">
                            {t('super.noOwnerInfo')}
                        </p>
                    )}
                </section>
            </div>
        </div>
    );
}
