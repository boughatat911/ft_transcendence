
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
                throw new Error("Failed to fetch organization details.");
            }

            const data: OrganizationDetails = await response.json();
            setOrganization(data);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [apiCall, id]);

    useEffect(() => {
        fetchOrganization();
    }, [fetchOrganization]);

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });

    if (loading) {
        return (
            <div className="h-full flex items-center justify-center text-[var(--muted-foreground)]">
                <RefreshCw size={20} className="animate-spin mr-3" />
                Loading organization...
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
                    Back to organizations
                </button>

                <div className="bg-[var(--card)] border border-[var(--destructive)]/30 rounded-2xl p-6">
                    <p className="text-sm text-[var(--destructive)]">
                        {error || "Organization not found."}
                    </p>
                    <button
                        onClick={fetchOrganization}
                        className="mt-3 text-sm font-semibold text-[var(--primary)]"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    const stats = [
        {
            label: "Employees",
            value: organization.stats.employees,
            icon: Users,
            color: "bg-[var(--info-muted)] text-[var(--info)]",
        },
        {
            label: "Products",
            value: organization.stats.products,
            icon: Package,
            color: "bg-[var(--accent)] text-[var(--accent-foreground)]",
        },
        {
            label: "Total Sales",
            value: organization.stats.sales,
            icon: ShoppingCart,
            color: "bg-[var(--warning-muted)] text-[var(--warning-foreground)]",
        },
        {
            label: "Revenue",
            value: `${organization.stats.revenue.toLocaleString("en-US")} MAD`,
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
                    Back to organizations
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                            <Building2 size={27} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold text-[var(--foreground)]">
                                {organization.name || "Unnamed organization"}
                            </h1>
                            <p className="text-sm text-[var(--muted-foreground)] mt-1">
                                Organization ID: #{organization.id}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={fetchOrganization}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm font-medium text-[var(--primary)] hover:bg-[var(--accent)] transition"
                    >
                        <RefreshCw size={16} />
                        Refresh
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
                        Organization Information
                    </h2>

                    <div className="space-y-5">
                        <div className="flex items-start gap-3">
                            <MapPin
                                size={18}
                                className="text-[var(--primary)] mt-0.5"
                            />
                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">
                                    Location
                                </p>
                                <p className="text-sm font-medium text-[var(--foreground)] mt-1">
                                    {organization.city || "Not provided"}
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
                                    Phone number
                                </p>
                                <p className="text-sm font-medium text-[var(--foreground)] mt-1">
                                    {organization.phoneNumber || "Not provided"}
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
                                    Registration date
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
                        Organization Owner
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
                                    {organization.owner.name || "Unnamed owner"}
                                </Link>

                                <p className="text-sm text-[var(--muted-foreground)] mt-1 flex items-center gap-2 break-all">
                                    <Mail size={14} className="shrink-0" />
                                    {organization.owner.email}
                                </p>

                                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                    User ID: #{organization.owner.id}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-[var(--muted-foreground)]">
                            No owner information available.
                        </p>
                    )}
                </section>
            </div>
        </div>
    );
}
