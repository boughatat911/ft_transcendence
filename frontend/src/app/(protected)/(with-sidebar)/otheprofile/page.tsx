
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApiCall } from "@/lib/APICall";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";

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

export default function OtherProfilePage() {
    const apiCall = useApiCall();
    const searchParams = useSearchParams();
    const employeeId = searchParams.get("id");

    const [employee, setEmployee] = useState<Employee | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!employeeId) {
            setError("Employee ID is missing");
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
                    throw new Error("Failed to fetch employees");
                }

                const data: Employee[] = await response.json();
                console.log("data : ", data);
                const foundEmployee = data.find(
                    (item) => String(item.id) === employeeId
                );

                if (!foundEmployee) {
                    throw new Error("Employee not found");
                }

                setEmployee(foundEmployee);
            } catch (err) {
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError("Something went wrong");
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
                <p className="mt-4 text-xs font-medium text-slate-400">Loading employee profile...</p>
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="flex min-h-60 flex-col items-center justify-center gap-4">
                <p className="text-sm text-red-500">
                    {error || "Employee not found"}
                </p>

                <Link
                    href="/employees"
                    className="text-sm font-semibold text-violet-600 hover:underline"
                >
                    Back to employees
                </Link>
            </div>
        );
    }

    const fullname = employee.FullName ?? "User";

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
            label: "Full name",
            value: formattedName,
            icon: UserRound,
        },
        {
            label: "Email address",
            value: employee.email,
            icon: Mail,
        },
        {
            label: "Role",
            value: employee.role,
            icon: ShieldCheck,
        },
        {
            label: "Account created",
            value: employee.createDat
                ? new Date(employee.createDat).toLocaleDateString()
                : null,
            icon: CalendarDays,
        },
        {
            label: "Last seen",
            value: employee.lastseen
                ? new Date(employee.lastseen).toLocaleString()
                : "Never",
            icon: Clock,
        },
    ];
    return (
        <div className="space-y-6 pb-8">

            {/* Header */}
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        Employee Profile
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        View this employee's personal and account information.
                    </p>
                </div>

                <Link
                    href="/employees"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
                >
                    <ArrowLeft size={14} />
                    Back
                </Link>
            </div>

            {/* Profile card */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center gap-4 sm:flex-row">

                    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-violet-100 bg-violet-600 text-2xl font-bold text-white">
                        {employee.profile_picture ? (
                            <img
                                src={employee.profile_picture}
                                alt="Profile picture"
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
                                {employee.role || "Member"}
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
                                {employee.isOnline ? "Online" : "Offline"}
                            </span>

                        </div>
                    </div>
                </div>
            </section>

            {/* Personal information */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="text-sm font-bold text-slate-900">
                        Personal information
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        Employee account and activity details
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
                        Account activity
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        Current employee availability
                    </p>
                </div>

                <div className="p-5">
                    <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                            <Activity size={17} />
                        </div>

                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                Current status
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                {employee.isOnline
                                    ? "Currently active"
                                    : "Currently offline"}
                            </p>
                        </div>
                    </div>
                </div>

            </section>

        </div>
    );
}
