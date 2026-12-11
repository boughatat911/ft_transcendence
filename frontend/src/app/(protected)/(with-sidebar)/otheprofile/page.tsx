
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApiCall } from "@/lib/APICall";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import { useTranslation } from "@/i18n/TranslationContext";
function roleLabel(role: string | null | undefined, t: (key: string) => string): string {
    if (!role) return t("misc.member");
    switch (role.toLowerCase()) {
        case "admin": return t("employees.admin");
        case "manager": return t("super.managerRole");
        case "cachier": case "cashier": return t("employees.cashier");
        case "accountant": return t("employees.accountant");
        case "super_admin": return t("super.superAdmin");
        default: return role;
    }
}


import {
    UserRound,
    Mail,
    ShieldCheck,
    CalendarDays,
    Clock,
    ArrowLeft,
    Activity,
} from "lucide-react";


type EmployeeRole =
    | "ADMIN"
    | "Manager"
    | "Cachier"
    | "Accountant";

type Employee = {
    id: number;
    FullName: string;
    email: string;
    phoneNumber: string | null;
    role: EmployeeRole;
    isAccountVerified: boolean;
    organization_id: number;
    lastseen: string | null;
    createDat: string;
    updateDat: string;
    profile_picture: string | null;
    profile_picture_public_id: string | null;
    isOnline?: boolean;
};

function InfoItem({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value?: string | null;
    icon: React.ElementType;
}) {
    const { t } = useTranslation();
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
                    {value || t("misc.notProvided")}
                </p>
            </div>
        </div>
    );
}

export default function OtherProfilePage() {
    const { t } = useTranslation();
    const apiCall = useApiCall();
    const searchParams = useSearchParams();
    const employeeId = searchParams.get("id");

    const [employee, setEmployee] = useState<Employee | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!employeeId) {
            setError(t("misc.employeeIdMissing"));
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        async function fetchEmployee() {
            try {
                setLoading(true);
                setError("");

                const response = await apiCall("/api/employee", {
                    method: "GET",
                    credentials: "include",
                });

                if (!response.ok) {
                    throw new Error(t("misc.failedFetchEmployees"));
                }

                const data: Employee[] = await response.json();
                console.log("data : ", data);
                const foundEmployee = data.find(
                    (item) => String(item.id) === employeeId
                );

                if (!foundEmployee) {
                    throw new Error(t("misc.employeeNotFound"));
                }

                setEmployee(foundEmployee);
            } catch (err) {
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError(t("misc.somethingWentWrong"));
                }
            } finally {
                setLoading(false);
            }
        }

        fetchEmployee();

        return () => controller.abort();
    }, [employeeId]);

    if (loading) {
        return (
            <div className="flex flex-col min-h-60 items-center justify-center">
                <BouncingDots className="w-16 text-indigo-600" />
                <p className="mt-4 text-xs font-medium text-slate-400">{t("misc.loadingEmployeeProfile")}</p>
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="flex min-h-60 flex-col items-center justify-center gap-4">
                <p className="text-sm text-red-500">
                    {error || t("misc.employeeNotFound")}
                </p>

                <Link
                    href="/employees"
                    className="text-sm font-semibold text-violet-600 hover:underline"
                >
                    {t("misc.backToEmployees")}
                </Link>
            </div>
        );
    }

    const fullname = employee.FullName ?? t("misc.userFallback");

    const initials = fullname
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((part, index, names) =>
            index === 0 || index === names.length - 1
                ? part[0].toUpperCase()
                : ""
        )
        .join("");

    const formattedName = fullname
        .trim()
        .split(/\s+/)
        .map((part) =>
            part[0].toUpperCase() + part.slice(1).toLowerCase()
        )
        .join(" ");

    const personalInfo = [
        {
            label: t("misc.fullName"),
            value: formattedName,
            icon: UserRound,
        },
        {
            label: t("misc.emailAddress"),
            value: employee.email,
            icon: Mail,
        },
        {
            label: t("misc.role"),
            value: roleLabel(employee.role, t),
            icon: ShieldCheck,
        },
        {
            label: t("misc.accountCreated"),
            value: employee.createDat ? new Date(employee.createDat).toLocaleDateString() : null,
            icon: CalendarDays,
        },
        {
            label: t("misc.lastSeen"),
            value: employee.lastseen
                ? new Date(employee.lastseen).toLocaleString()
                : t("misc.never"),
            icon: Clock,
        },
    ];
    return (
        <div className="space-y-6 pb-8">

            {/* Header */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        {t("misc.employeeProfile")}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {t("misc.employeeProfileSub")}
                    </p>
                </div>

                <Link
                    href="/employees"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                    <ArrowLeft size={14} />
                    {t("common.back")}
                </Link>
            </div>

            {/* Profile card */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center gap-4 sm:flex-row">

                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-violet-100 bg-violet-600 text-2xl font-bold text-white">
                        {employee.profile_picture ? (
                            <img
                                src={employee.profile_picture}
                                alt={t("misc.profilePicture")}
                                className="size-full object-cover"
                            />
                        ) : (
                            initials
                        )}
                    </div>

                    <div className="text-center sm:text-left">
                        <h2 className="text-lg font-bold text-slate-900">
                            {employee.FullName}
                        </h2>

                        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">

                            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                {employee.role ? roleLabel(employee.role, t) : t("misc.member")}
                            </span>

                            <span
                                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${employee.isOnline
                                    ? "bg-emerald-50 text-emerald-600"
                                    : "bg-slate-100 text-slate-500"
                                    }`}
                            >
                                <span
                                    className={`size-1.5 rounded-full ${employee.isOnline
                                        ? "bg-emerald-500"
                                        : "bg-slate-400"
                                        }`}
                                />
                                {employee.isOnline ? t("common.online") : t("common.offline")}
                            </span>

                        </div>
                    </div>
                </div>
            </section>

            {/* Personal information */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="text-sm font-bold text-slate-900">
                        {t("misc.personalInformation")}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        {t("misc.personalInformationSub")}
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
                </div>

            </section>

            {/* Account activity */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="text-sm font-bold text-slate-900">
                        {t("misc.accountActivity")}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        {t("misc.accountActivitySub")}
                    </p>
                </div>

                <div className="p-5">
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                            <Activity size={17} />
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                {t("misc.currentStatus")}
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800">
{employee.isOnline ? t("employees.currentlyActive") : t("employees.currentlyOffline")}
                            </p>
                        </div>
                    </div>
                </div>

            </section>

        </div>
    );
}
