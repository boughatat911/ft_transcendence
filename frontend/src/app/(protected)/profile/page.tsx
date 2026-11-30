
"use client";

import { AuthContext } from "@/contexts/AuthContext";
import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import {
    Settings,
    UserRound,
    Building2,
    Mail,
    Phone,
    MapPin,
    ShieldCheck,
} from "lucide-react";

interface Organization {
    id: number;
    organization_name: string | null;
    phoneNumber: string | null;
    city: string | null;
    address: string | null;
    ownerUserId: number;
    createDat: string;
    updateDat: string;
}

function InfoItem({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value?: string | null;
    icon: React.ElementType;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                <Icon size={17} />
            </div>

            <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                    {label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}

export default function Profile() {
    const context = useContext(AuthContext);
    const user = context?.authUser;

    const [organization, setOrganization] =
        useState<Organization | null>(null);
    const [loading, setLoading] = useState(false);
    const [orgError, setOrgError] = useState(false);

    const organizationId = user?.organization_id;

    useEffect(() => {
        if (!organizationId) return;

        const controller = new AbortController();

        async function fetchOrganization() {
            try {
                setLoading(true);
                setOrgError(false);

                const apiUrl =
                    process.env.NEXT_PUBLIC_API_URL ??
                    "http://localhost:5000";

                const response = await fetch(
                    `${apiUrl}/organization/${organizationId}`,
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch organization");
                }

                const data = await response.json();
                setOrganization(data);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name !== "AbortError"
                ) {
                    console.error(error);
                    setOrgError(true);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchOrganization();

        return () => controller.abort();
    }, [organizationId]);

    if (!user) {
        return (
            <div className="flex min-h-60 items-center justify-center text-sm text-slate-500">
                Loading profile...
            </div>
        );
    }

    const fullname = user.FullName ?? "User";
    const initials = fullname
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part: string) => part[0].toUpperCase())
        .join("");

    const personalInfo = [
        {
            label: "Full name",
            value: fullname,
            icon: UserRound,
        },
        {
            label: "Email address",
            value: user.email,
            icon: Mail,
        },
        {
            label: "Phone number",
            value: user.phoneNumber,
            icon: Phone,
        },
        {
            label: "Role",
            value: user.role,
            icon: ShieldCheck,
        },
    ];

    const organizationInfo = [
        {
            label: "Organization name",
            value: organization?.organization_name,
            icon: Building2,
        },
        {
            label: "Phone number",
            value: organization?.phoneNumber,
            icon: Phone,
        },
        {
            label: "City",
            value: organization?.city,
            icon: MapPin,
        },
        {
            label: "Address",
            value: organization?.address,
            icon: MapPin,
        },
    ];

    return (
        <div className="space-y-6 pb-8">

            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        My Profile
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        View your personal and organization information.
                    </p>
                </div>

                <Link
                    href="/settings"
                    aria-label="Open settings"
                    title="Settings"
                    className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600"
                >
                    <Settings size={17} />
                </Link>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                    <div className="flex size-20 shrink-0 items-center justify-center rounded-full border-4 border-violet-100 bg-violet-600 text-2xl font-bold text-white">
                        {initials || "U"}
                    </div>

                    <div className="text-center sm:text-left">
                        <h2 className="text-lg font-bold text-slate-900">
                            {fullname}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {user.email || "No email provided"}
                        </p>

                        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                {user.role || "Member"}
                            </span>

                            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                Active account
                            </span>
                        </div>
                    </div>
                </div>
            </section>


            {/* Profile information */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="text-sm font-bold text-slate-900">
                        Profile information
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                        Your personal account and organization details
                    </p>
                </div>

                <div className="grid gap-x-8 gap-y-7 p-5 sm:grid-cols-2">
                    {personalInfo.map((item) => (
                        <InfoItem
                            key={item.label}
                            label={item.label}
                            value={item.value}
                            icon={item.icon}
                        />
                    ))}

                    {organizationInfo.map((item) => (
                        <InfoItem
                            key={item.label}
                            label={item.label}
                            value={item.value}
                            icon={item.icon}
                        />
                    ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                    <div>
                        <p className="text-sm font-semibold text-slate-800">
                            Need to update your information?
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Manage your account and organization details in Settings.
                        </p>
                    </div>

                    <Link
                        href="./settings"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600"
                    >
                        <Settings size={14} />
                        Update information
                    </Link>
                </div>
            </section>


        </div>
    );
}
