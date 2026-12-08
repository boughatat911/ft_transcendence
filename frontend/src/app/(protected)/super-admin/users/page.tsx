
"use client";

import { useApiCall } from "@/lib/APICall";
import { useCallback, useEffect, useState } from "react";
import {
    Users,
    Search,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Mail,
    Building2,
    ShieldCheck,
    Eye,
} from "lucide-react";

import Link from "next/link";
type PlatformUser = {
    id: number;
    FullName: string | null;
    email: string | null;
    phoneNumber: string | null;
    role: string;

    isAccountVerified: boolean;
    profile_picture: string | null;
    lastseen: string | null;

    organization: {
        id: number;
        name: string;
    } | null;

    createdAt: string;
    updatedAt: string;
    removedAt: string | null;
};

type UsersResponse = {
    data: PlatformUser[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
};

const roleStyles: Record<string, string> = {
    admin: "bg-[var(--primary)]/10 text-[var(--primary)]",
    manager: "bg-[var(--info-muted)] text-[var(--info)]",
    cachier: "bg-[var(--success-muted)] text-[var(--success)]",
    accountant: "bg-[var(--warning-muted)] text-[var(--warning-foreground)]",
    super_admin: "bg-[var(--accent)] text-[var(--accent-foreground)]",
};

export default function SuperAdminUsersPage() {
    const apiCall = useApiCall();

    const [users, setUsers] = useState<PlatformUser[]>([]);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                page: String(page),
                limit: "10",
                search,
                role,
            });

            const response = await apiCall(
                `/api/super-admin/users?${params.toString()}`,
                {
                    method: "GET",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Failed to fetch users.");
            }

            const result: UsersResponse = await response.json();

            setUsers(result.data);
            setPagination(result.pagination);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [apiCall, page, search, role]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const handleRoleChange = (value: string) => {
        setRole(value);
        setPage(1);
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });

    const getInitials = (name: string | null) => {
        if (!name?.trim()) return "?";

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join("");
    };

    return (
        <div className="max-w-7xl mx-auto space-y-7 text-[var(--foreground)]">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] mb-2">
                        <span>Platform</span>
                        <span>/</span>
                        <span className="text-[var(--primary)] font-medium">
                            Users
                        </span>
                    </div>

                    <h1 className="text-2xl font-bold text-[var(--foreground)]">
                        Platform Users
                    </h1>

                    <p className="text-sm text-[var(--muted-foreground)] mt-1">
                        View and manage users across SellerFlow.
                    </p>
                </div>

                <button
                    onClick={fetchUsers}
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
                    <Users size={23} />
                </div>

                <div>
                    <p className="text-sm text-[var(--muted-foreground)]">
                        Total platform users
                    </p>
                    <p className="text-2xl font-bold text-[var(--foreground)]">
                        {loading && pagination.total === 0
                            ? "—"
                            : pagination.total.toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Search and filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <form
                    onSubmit={handleSearch}
                    className="relative flex-1"
                >
                    <Search
                        size={18}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                    />

                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search by name or email..."
                        className="w-full pl-11 pr-4 py-3 bg-[var(--card)] border border-[var(--input)] rounded-xl text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20 transition"
                    />
                </form>

                <select
                    value={role}
                    onChange={(e) => handleRoleChange(e.target.value)}
                    className="px-4 py-3 bg-[var(--card)] border border-[var(--input)] rounded-xl text-sm text-[var(--foreground)] outline-none focus:border-[var(--ring)] min-w-[170px]"
                >
                    <option value="">All roles</option>
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="cachier">Cashier</option>
                    <option value="accountant">Accountant</option>
                </select>

                <button
                    onClick={(e) => {
                        e.preventDefault();
                        setPage(1);
                        setSearch(searchInput.trim());
                    }}
                    disabled={loading}
                    className="px-6 py-3 bg-[var(--primary)] hover:opacity-90 text-[var(--primary-foreground)] rounded-xl text-sm font-semibold transition disabled:opacity-50"
                >
                    Search
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-[var(--destructive)]/10 border border-[var(--destructive)]/30 rounded-xl p-4 flex items-center justify-between gap-3">
                    <p className="text-sm text-[var(--destructive)]">
                        {error}
                    </p>
                    <button
                        onClick={fetchUsers}
                        className="text-sm font-semibold text-[var(--destructive)]"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Users table */}
            <div className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-[var(--border)]">
                    <h2 className="font-bold text-[var(--foreground)]">
                        All Users
                    </h2>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">
                        Platform accounts and their organization roles.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-[var(--muted)] text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                                <th className="px-6 py-4 font-semibold">User</th>
                                <th className="px-6 py-4 font-semibold">Role</th>
                                <th className="px-6 py-4 font-semibold">Organization</th>
                                <th className="px-6 py-4 font-semibold">Joined</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold uppercase text-[var(--muted-foreground)]">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[var(--border)]">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-16 text-center text-sm text-[var(--muted-foreground)]">
                                        <RefreshCw
                                            size={20}
                                            className="animate-spin mx-auto mb-3 text-[var(--primary)]"
                                        />
                                        Loading users...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-16 text-center text-sm text-[var(--muted-foreground)]">
                                        Unable to display users.
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-16 text-center">
                                        <Users
                                            size={28}
                                            className="mx-auto mb-3 text-[var(--muted-foreground)]"
                                        />
                                        <p className="text-sm font-semibold text-[var(--foreground)]">
                                            No users found
                                        </p>
                                        <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                            Try changing your search or role filter.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="hover:bg-[var(--accent)]/50 transition cursor-pointer"
                                    >
                                        {/* User */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3 min-w-[210px]">
                                                <div className="w-10 h-10 shrink-0 text-[var(--primary)] flex items-center justify-center text-sm font-bold">
                                                    {user.profile_picture ? <img
                                                        src={user.profile_picture}
                                                        alt="Profile picture"
                                                        className="size-full object-cover rounded-full"
                                                    /> : ""}
                                                </div>
                                                <div>
                                                    {user.FullName || "Unnamed user"}
                                                    <p className="text-xs text-[var(--muted-foreground)] mt-1 flex items-center gap-1.5">
                                                        <Mail size={12} />
                                                        {user.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Role */}
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${roleStyles[user.role] ||
                                                    "bg-[var(--muted)] text-[var(--muted-foreground)]"
                                                    }`}
                                            >
                                                <ShieldCheck size={13} />
                                                {user.role}
                                            </span>
                                        </td>

                                        {/* Organization */}
                                        <td className="px-6 py-4">
                                            {user.organization ? (
                                                <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)] min-w-[150px]">
                                                    <Building2
                                                        size={15}
                                                        className="text-[var(--primary)]"
                                                    />
                                                    {user.organization.name}
                                                </div>
                                            ) : (
                                                <span className="text-sm text-[var(--muted-foreground)]">
                                                    No organization
                                                </span>
                                            )}
                                        </td>

                                        {/* Joined */}
                                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)] whitespace-nowrap">
                                            {formatDate(user.createdAt)}
                                        </td>
                                        {/* Actions */}
                                        <td className="px-6 py-4">
                                            <Link
                                                href={`/super-admin/users/${user.id}`}
                                                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition hover:border-[var(--primary)] hover:bg-[var(--accent)] hover:text-[var(--primary)]"
                                            >
                                                <Eye size={14} />
                                                View details
                                            </Link>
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
                        users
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
