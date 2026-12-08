
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
    ArrowLeft,
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    Building2,
    CalendarDays,
    Clock,
    RefreshCw,
    MapPin,
    Globe,
    BadgeCheck,
    CircleAlert,
} from "lucide-react";

type Organization = {
    id: number;
    organization_name: string;
    phoneNumber: string | null;
    city: string | null;
    address: string | null;
    currency: string;
    language: string;
};

type PlatformUser = {
    id: number;
    FullName: string | null;
    email: string | null;
    phoneNumber: string | null;
    role: string;
    isAccountVerified: boolean;
    removed_at: string | null;
    organization_id: number | null;
    lastseen: string | null;
    createDat: string;
    updateDat: string;
    profile_picture: string | null;
    organization: Organization | null;
};

function formatDate(value: string | null) {
    if (!value) return "Never";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function InfoItem({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ElementType;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="rounded-lg bg-[var(--accent)] p-2 text-[var(--muted-foreground)]">
                <Icon size={17} />
            </div>

            <div className="min-w-0">
                <p className="text-xs text-[var(--muted-foreground)]">
                    {label}
                </p>
                <p className="mt-1 break-words text-sm font-medium text-[var(--foreground)]">
                    {value}
                </p>
            </div>
        </div>
    );
}

export default function UserDetailsPage() {
    const params = useParams();
    const id = params.id as string;

    const [user, setUser] = useState<PlatformUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchUser = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`/api/super-admin/users/${id}`, {
                method: "GET",
                credentials: "include",
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.message || "Failed to load user details");
            }

            const data: PlatformUser = await response.json();
            setUser(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        if (id) fetchUser();
    }, [id, fetchUser]);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
                    <RefreshCw size={18} className="animate-spin" />
                    Loading user details...
                </div>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="mx-auto max-w-4xl p-6">
                <Link
                    href="/super-admin/users"
                    className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                    <ArrowLeft size={16} />
                    Back to users
                </Link>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
                    <CircleAlert
                        size={32}
                        className="mx-auto mb-3 text-[var(--destructive)]"
                    />
                    <h2 className="font-semibold text-[var(--foreground)]">
                        Unable to load user
                    </h2>
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                        {error || "User not found"}
                    </p>

                    <button
                        onClick={fetchUser}
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-foreground)]"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    const isRemoved = Boolean(user.removed_at);

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <Link
                        href="/super-admin/users"
                        className="mb-3 inline-flex items-center gap-2 text-sm text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
                    >
                        <ArrowLeft size={16} />
                        Back to users
                    </Link>

                    <h1 className="text-2xl font-bold text-[var(--foreground)]">
                        User details
                    </h1>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                        View account information and organization details.
                    </p>
                </div>

                <button
                    onClick={fetchUser}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--accent)]"
                >
                    <RefreshCw size={15} />
                    Refresh
                </button>
            </div>

            {/* User profile */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    {user.profile_picture ? (
                        <img
                            src={user.profile_picture}
                            alt={user.FullName || "User"}
                            className="h-20 w-20 rounded-full border border-[var(--border)] object-cover"
                        />
                    ) : (
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--primary)]">
                            <UserRound size={34} />
                        </div>
                    )}

                    <div className="min-w-0 flex-1">
                        <h2 className="text-xl font-bold text-[var(--foreground)]">
                            {user.FullName || "Unnamed user"}
                        </h2>
                        <p className="mt-1 break-all text-sm text-[var(--muted-foreground)]">
                            {user.email || "No email provided"}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-full bg-[var(--info-muted)] px-3 py-1 text-xs font-semibold capitalize text-[var(--info-foreground)]">
                                {user.role.replaceAll("_", " ")}
                            </span>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${isRemoved
                                    ? "bg-[var(--destructive-muted)] text-[var(--destructive)]"
                                    : "bg-[var(--success-muted)] text-[var(--success)]"
                                    }`}
                            >
                                {isRemoved ? "Removed" : "Active"}
                            </span>

                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${user.isAccountVerified
                                    ? "bg-[var(--success-muted)] text-[var(--success)]"
                                    : "bg-[var(--warning-muted)] text-[var(--warning)]"
                                    }`}
                            >
                                {user.isAccountVerified ? (
                                    <BadgeCheck size={13} />
                                ) : (
                                    <CircleAlert size={13} />
                                )}
                                {user.isAccountVerified
                                    ? "Verified"
                                    : "Not verified"}
                            </span>
                        </div>
                    </div>

                    <div className="text-sm text-[var(--muted-foreground)] sm:text-right">
                        <p className="text-xs">User ID</p>
                        <p className="mt-1 font-semibold text-[var(--foreground)]">
                            #{user.id}
                        </p>
                    </div>
                </div>
            </section>

            {/* Personal information */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-[var(--accent)] p-2 text-[var(--primary)]">
                        <UserRound size={19} />
                    </div>
                    <div>
                        <h2 className="font-semibold text-[var(--foreground)]">
                            Personal information
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)]">
                            User contact details
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoItem
                        icon={UserRound}
                        label="Full name"
                        value={user.FullName || "Not provided"}
                    />
                    <InfoItem
                        icon={Mail}
                        label="Email address"
                        value={user.email || "Not provided"}
                    />
                    <InfoItem
                        icon={Phone}
                        label="Phone number"
                        value={user.phoneNumber || "Not provided"}
                    />
                    <InfoItem
                        icon={ShieldCheck}
                        label="Account role"
                        value={user.role.replaceAll("_", " ")}
                    />
                    <InfoItem
                        icon={BadgeCheck}
                        label="Verification"
                        value={user.isAccountVerified ? "Verified" : "Not verified"}
                    />
                    <InfoItem
                        icon={CalendarDays}
                        label="Registration date"
                        value={formatDate(user.createDat)}
                    />
                </div>
            </section>

            {/* Organization */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-[var(--accent)] p-2 text-[var(--primary)]">
                        <Building2 size={19} />
                    </div>
                    <div>
                        <h2 className="font-semibold text-[var(--foreground)]">
                            Organization
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)]">
                            Organization associated with this user
                        </p>
                    </div>
                </div>

                {user.organization ? (
                    <>
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-lg font-semibold text-[var(--foreground)]">
                                    {user.organization.organization_name}
                                </h3>
                                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                                    Organization ID: #{user.organization.id}
                                </p>
                            </div>

                            <Link
                                href={`/super-admin/organizations/${user.organization.id}`}
                                className="text-sm font-medium text-[var(--primary)] hover:underline"
                            >
                                View organization
                            </Link>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            <InfoItem
                                icon={Phone}
                                label="Organization phone"
                                value={user.organization.phoneNumber || "Not provided"}
                            />
                            <InfoItem
                                icon={MapPin}
                                label="City"
                                value={user.organization.city || "Not provided"}
                            />
                            <InfoItem
                                icon={MapPin}
                                label="Address"
                                value={user.organization.address || "Not provided"}
                            />
                            <InfoItem
                                icon={Globe}
                                label="Currency"
                                value={user.organization.currency || "Not provided"}
                            />
                            <InfoItem
                                icon={Globe}
                                label="Language"
                                value={user.organization.language || "Not provided"}
                            />
                        </div>
                    </>
                ) : (
                    <div className="rounded-lg border border-dashed border-[var(--border)] p-6 text-center">
                        <Building2
                            size={25}
                            className="mx-auto mb-2 text-[var(--muted-foreground)]"
                        />
                        <p className="text-sm font-medium text-[var(--foreground)]">
                            No organization associated
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                            This user does not belong to an organization.
                        </p>
                    </div>
                )}
            </section>

            {/* Account activity */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
                <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-lg bg-[var(--accent)] p-2 text-[var(--primary)]">
                        <Clock size={19} />
                    </div>
                    <div>
                        <h2 className="font-semibold text-[var(--foreground)]">
                            Account activity
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)]">
                            Account timestamps and activity
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoItem
                        icon={CalendarDays}
                        label="Created at"
                        value={formatDate(user.createDat)}
                    />
                    <InfoItem
                        icon={RefreshCw}
                        label="Last updated"
                        value={formatDate(user.updateDat)}
                    />
                    <InfoItem
                        icon={Clock}
                        label="Last seen"
                        value={formatDate(user.lastseen)}
                    />
                    {user.removed_at && (
                        <InfoItem
                            icon={CircleAlert}
                            label="Removed at"
                            value={formatDate(user.removed_at)}
                        />
                    )}
                </div>
            </section>
        </div>
    );
}
