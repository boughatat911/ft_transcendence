
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Building2,
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Phone,
    CalendarDays,
    Users,
    Eye,
} from "lucide-react";
import { useApiCall } from "@/lib/APICall";

type Organization = {
    id: number;
    name: string | null;
    city: string | null;
    phoneNumber: string | null;
    createdAt: string;
    owner: {
        id: number;
        name: string | null;
        email: string;
    } | null;
};

type OrganizationsResponse = {
    data: Organization[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
};

export default function OrganizationsPage() {
    const router = useRouter();
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const apiCall = useApiCall();

    const fetchOrganizations = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                page: String(page),
                limit: "10",
                search,
            });

            const response = await apiCall(
                `/api/super-admin/organizations?${params.toString()}`,
                {
                    method: "GET",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch organizations.");
            }

            const result: OrganizationsResponse = await response.json();

            setOrganizations(result.data);
            setPagination(result.pagination);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [apiCall, page, search]);

    useEffect(() => {
        fetchOrganizations();
    }, [fetchOrganizations]);

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    };

    return (
        <div className="max-w-7xl mx-auto space-y-7">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] mb-2">
                        <span>Platform</span>
                        <span>/</span>
                        <span className="text-[var(--primary)] font-medium">
                            Organizations
                        </span>
                    </div>

                    <h1 className="text-2xl font-bold text-[var(--foreground)]">
                        Organizations
                    </h1>

                    <p className="text-sm text-[var(--muted-foreground)] mt-1">
                        Manage and monitor all SellerFlow organizations.
                    </p>
                </div>

                <button
                    onClick={fetchOrganizations}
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

            {/* Summary */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                    <Building2 size={23} />
                </div>

                <div>
                    <p className="text-sm text-[var(--muted-foreground)]">
                        Total organizations
                    </p>
                    <p className="text-2xl font-bold text-[var(--foreground)]">
                        {loading && pagination.total === 0
                            ? "—"
                            : pagination.total.toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Search */}
            <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-3"
            >
                <div className="relative flex-1">
                    <Search
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                    />

                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search by organization, owner, or email..."
                        className="w-full pl-11 pr-4 py-3 bg-[var(--card)] border border-[var(--input)] rounded-xl text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/10 transition"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-3 bg-[var(--primary)] hover:opacity-90 text-[var(--primary-foreground)] rounded-xl text-sm font-semibold transition disabled:opacity-50"
                >
                    Search
                </button>
            </form>

            {/* Error */}
            {error && (
                <div className="bg-[var(--destructive)]/10 border border-[var(--destructive)]/30 rounded-xl p-4 flex items-center justify-between gap-3">
                    <p className="text-sm text-[var(--destructive)]">
                        {error}
                    </p>
                    <button
                        onClick={fetchOrganizations}
                        className="text-sm font-semibold text-[var(--destructive)]"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Organizations table */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-[var(--border)] flex items-center justify-between">
                    <div>
                        <h2 className="font-bold text-[var(--card-foreground)]">
                            All Organizations
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)] mt-1">
                            {pagination.total} registered organizations
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                        <Users size={15} />
                        {pagination.total} total
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-[var(--muted)] text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                                <th className="px-6 py-4 font-semibold">
                                    Organization
                                </th>
                                <th className="px-6 py-4 font-semibold">
                                    Owner
                                </th>
                                <th className="px-6 py-4 font-semibold">
                                    Location
                                </th>
                                <th className="px-6 py-4 font-semibold">
                                    Phone
                                </th>
                                <th className="px-6 py-4 font-semibold">
                                    Created
                                </th>
                                <th className="px-6 py-4 font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--border)]">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-6 py-16 text-center text-sm text-[var(--muted-foreground)]"
                                    >
                                        <RefreshCw
                                            size={20}
                                            className="animate-spin mx-auto mb-3 text-[var(--primary)]"
                                        />
                                        Loading organizations...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-6 py-16 text-center text-sm text-[var(--muted-foreground)]"
                                    >
                                        Unable to display organizations.
                                    </td>
                                </tr>
                            ) : organizations.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-6 py-16 text-center"
                                    >
                                        <Building2
                                            size={28}
                                            className="mx-auto mb-3 text-[var(--muted-foreground)]"
                                        />
                                        <p className="text-sm font-semibold text-[var(--foreground)]">
                                            No organizations found
                                        </p>
                                        <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                            Try changing your search.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                organizations.map((org) => (
                                    <tr
                                        key={org.id}
                                        // onClick={() =>
                                        //     router.push(
                                        //         `/super-admin/organizations/${org.id}`
                                        //     )
                                        // }
                                        className="hover:bg-[var(--accent)]/40 transition cursor-pointer"
                                    >
                                        {/* Organization */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3 min-w-[190px]">
                                                <div className="w-10 h-10 shrink-0 rounded-xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                                                    <Building2 size={19} />
                                                </div>

                                                <div>
                                                    <p className="text-sm font-semibold text-[var(--foreground)]">
                                                        {org.name ||
                                                            "Unnamed organization"}
                                                    </p>
                                                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                                        ID: #{org.id}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Owner */}
                                        <td className="px-6 py-4">
                                            {org.owner ? (
                                                <div className="min-w-[180px]">
                                                    <p className="text-sm font-medium text-[var(--foreground)]">
                                                        {org.owner.name ||
                                                            "Unnamed owner"}
                                                    </p>
                                                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                                        {org.owner.email}
                                                    </p>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-[var(--muted-foreground)]">
                                                    No owner
                                                </span>
                                            )}
                                        </td>

                                        {/* Location */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                                                <MapPin size={15} />
                                                {org.city || "Not provided"}
                                            </div>
                                        </td>

                                        {/* Phone */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
                                                <Phone size={14} />
                                                {org.phoneNumber || "—"}
                                            </div>
                                        </td>

                                        {/* Created */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] whitespace-nowrap">
                                                <CalendarDays size={15} />
                                                {formatDate(org.createdAt)}
                                            </div>
                                        </td>
                                        {/* Actions */}
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    router.push(`/super-admin/organizations/${org.id}`);
                                                }}
                                                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--primary)] hover:bg-[var(--accent)] hover:text-[var(--primary)]"
                                            >
                                                <Eye size={14} />
                                                View details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-5 py-4 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-[var(--muted-foreground)]">
                        Showing{" "}
                        <span className="font-semibold text-[var(--foreground)]">
                            {pagination.total === 0
                                ? 0
                                : (page - 1) * pagination.limit + 1}
                            {" - "}
                            {Math.min(
                                page * pagination.limit,
                                pagination.total
                            )}
                        </span>{" "}
                        of{" "}
                        <span className="font-semibold text-[var(--foreground)]">
                            {pagination.total}
                        </span>{" "}
                        organizations
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() =>
                                setPage((prev) => Math.max(1, prev - 1))
                            }
                            disabled={page <= 1 || loading}
                            className="w-9 h-9 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed transition"
                            aria-label="Previous page"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        <span className="text-sm text-[var(--foreground)] px-2">
                            Page <strong>{page}</strong> of{" "}
                            <strong>
                                {Math.max(1, pagination.totalPages)}
                            </strong>
                        </span>

                        <button
                            onClick={() =>
                                setPage((prev) =>
                                    Math.min(
                                        pagination.totalPages,
                                        prev + 1
                                    )
                                )
                            }
                            disabled={
                                page >= pagination.totalPages || loading
                            }
                            className="w-9 h-9 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed transition"
                            aria-label="Next page"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
