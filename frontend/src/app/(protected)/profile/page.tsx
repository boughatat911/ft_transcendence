
"use client";

import { AuthContext } from "@/contexts/AuthContext";
import { useContext, useEffect, useState } from "react";
import {
    Camera,
    ShieldCheck,
    LockKeyhole,
    Monitor,
    Smartphone,
    MapPin,
    LogOut,
    KeyRound,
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

const initialProfile = {
    fullName: "Soufiane Tazi",
    jobTitle: "Founder & Owner",
    email: "soufiane@atlascosmetics.ma",
    phone: "+212 6 61 23 45 67",
    language: "English",
    timezone: "Africa/Casablanca (GMT+1)",
};

export default function Profile() {
    const [profile, setProfile] = useState(initialProfile);
    const [savedProfile, setSavedProfile] = useState(initialProfile);
    const [twoFactor, setTwoFactor] = useState(true);
    const [loginAlerts, setLoginAlerts] = useState(true);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [organization, setOrganization] = useState<Organization | null>(null);

    const updateField = (field: keyof typeof profile, value: string) => {
        setProfile((prev) => ({ ...prev, [field]: value }));
    };

    const context = useContext(AuthContext);
    const user = context?.authUser;
    // console.log(context);
    // async function orgFunc() {
    //     const data = await fetch("http://localhost:5000/organization/" + user.organization_id);
    //     const res = await data.json();
    //     setOrganization(res);
    // }

    useEffect(() => {
        let ignore = false;

        async function orgFunc() {
            const data = await fetch(
                `http://localhost:5000/organization/${user.organization_id}`
            );
            const res = await data.json();

            if (!ignore) {
                setOrganization(res);
            }
        }

        orgFunc();

        return () => {
            ignore = true;
        };
    }, [user.organization_id]);

    const personellInfo = [
        {
            id: "1",
            key: "Full name",
            value: user.FullName,
        },
        {
            id: "2",
            key: "Organization",
            value: organization?.organization_name ?? "Loading ...",
        },
        {
            id: "3",
            key: "Email address",
            value: user.email,
        },
        {
            id: "4",
            key: "Phone",
            value: user.phoneNumber,
        },
        {
            id: "5",
            key: "Language",
            value: "English",
        },
        {
            id: "6",
            key: "Time zone",
            value: "Africa/Casablanca (GMT+1)",
        },
    ];
    const fullname = user?.FullName ?? "";
    const arr = fullname.toUpperCase().split(" ");
    const userName = arr.length >= 2
        ? arr[0][0] + arr[1][0]
        : fullname.slice(0, 2).toUpperCase();
    const handleSave = () => {
        setSavedProfile(profile);
        // Connect this to your backend 
    };

    const handleDiscard = () => {
        setProfile(savedProfile);
    };

    const inputClass =
        "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

    const labelClass = "mb-2 block text-xs font-semibold text-slate-600";

    return (
        <div className="space-y-5 pb-8">
            {/* Page heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">My Profile</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Manage your personal information and account security.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={handleSave}
                        className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-red-400"
                    >
                        Sign out
                    </button>
                </div>
            </div>

            {/* Main content */}
            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[290px_minmax(0,1fr)]">
                {/* Left column */}
                <div className="space-y-4">
                    {/* Profile card */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex flex-col items-center text-center">
                            <div className="relative">
                                <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-violet-100 bg-violet-600 text-3xl font-semibold text-white">
                                    {userName}
                                </div>
                                <button
                                    aria-label="Change profile photo"
                                    className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-violet-600 text-white hover:bg-violet-700"
                                >
                                    <Camera size={14} />
                                </button>
                            </div>

                            <h2 className="mt-4 text-lg font-bold text-slate-900">
                                {fullname}
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">{ }</p>

                            <div className="mt-3 flex gap-2">
                                <span className="rounded-full bg-violet-100 px-3 py-1 text-[10px] font-semibold text-violet-700">
                                    Owner
                                </span>
                                <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-semibold text-emerald-600">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    Active
                                </span>
                            </div>

                            <button className="mt-4 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50">
                                Change photo
                            </button>
                        </div>

                        <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100">
                            {[
                                ["Business", "Atlas Cosmetics"],
                                ["Stores", "2 locations"],
                                ["Member since", "Jan 2025"],
                                ["Last login", "Today, 08:42"],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between gap-2 py-3 text-xs"
                                >
                                    <span className="text-slate-500">{label}</span>
                                    <span className="font-semibold text-slate-800">{value}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Business summary */}
                    {/* <section className="grid grid-cols-3 divide-x divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
                        {[
                            ["62,400", "MAD this month"],
                            ["1,284", "Orders"],
                            ["5", "Team members"],
                        ].map(([value, label]) => (
                            <div key={label} className="px-2 py-4 text-center">
                                <p className="text-base font-bold text-slate-900">{value}</p>
                                <p className="mt-1 text-[10px] text-slate-500">{label}</p>
                            </div>
                        ))}
                    </section> */}
                </div>

                <div className="space-y-4">
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-4 py-4">
                            <h3 className="text-sm font-bold text-slate-900">
                                Personal information
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Shown to your team and on receipts you issue
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 p-4 md:grid-cols-2">
                            {personellInfo.map((elem) => {
                                return (
                                    <div key={elem.id}>
                                        <label className={labelClass}>{elem.key}</label>
                                        <label className="text-md flex items-center gap-2 text-md">
                                            <div className="size-1.5 bg-violet-600 rounded-full"></div>
                                            {elem.value}
                                        </label>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Security */}
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-4 py-4">
                            <h3 className="text-sm font-bold text-slate-900">Security</h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Protect access to your business data
                            </p>
                        </div>

                        <div className="divide-y divide-slate-100">
                            <div className="flex items-center justify-between gap-4 px-4 py-4">
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">Password</p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Last changed 3 months ago
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                                    className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    <KeyRound size={14} />
                                    Change password
                                </button>
                            </div>

                            {showPasswordForm && (
                                <div className="grid gap-3 bg-slate-50 p-4 sm:grid-cols-2">
                                    <input
                                        type="password"
                                        placeholder="Current password"
                                        className={inputClass}
                                    />
                                    <input
                                        type="password"
                                        placeholder="New password"
                                        className={inputClass}
                                    />
                                    <input
                                        type="password"
                                        placeholder="Confirm new password"
                                        className={inputClass}
                                    />
                                    <button className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-700">
                                        Update password
                                    </button>
                                </div>
                            )}

                            <ToggleRow
                                title="Two-factor authentication"
                                description="Require a verification code each time you sign in."
                                enabled={twoFactor}
                                onChange={setTwoFactor}
                            />

                            <ToggleRow
                                title="Login alerts"
                                description="Email me when a new device signs in to my account."
                                enabled={loginAlerts}
                                onChange={setLoginAlerts}
                            />
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-4 py-4">
                            <h3 className="text-sm font-bold text-slate-900">
                                Active sessions
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Devices currently signed in to your account
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[520px] text-left text-xs">
                                <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                                    <tr>
                                        <th className="px-4 py-3 font-semibold">Device</th>
                                        <th className="px-4 py-3 font-semibold">Location</th>
                                        <th className="px-4 py-3 font-semibold">Last active</th>
                                        <th className="px-4 py-3 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    <SessionRow
                                        icon={<Monitor size={17} />}
                                        device="Linux · Chrome"
                                        detail="Current device"
                                        location="Khouribga, Morocco"
                                        active="Now"
                                        current
                                    />
                                    <SessionRow
                                        icon={<Smartphone size={17} />}
                                        device="iPhone · Safari"
                                        detail="Mobile device"
                                        location="Casablanca, Morocco"
                                        active="2 hours ago"
                                    />
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

function ToggleRow({
    title,
    description,
    enabled,
    onChange,
}: {
    title: string;
    description: string;
    enabled: boolean;
    onChange: (value: boolean) => void;
}) {
    return (
        <div className="flex items-center justify-between gap-4 px-4 py-4">
            <div>
                <p className="text-sm font-semibold text-slate-800">{title}</p>
                <p className="mt-1 text-xs text-slate-500">{description}</p>
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={title}
                onClick={() => onChange(!enabled)}
                className={`relative h-5 w-9 shrink-0 rounded-full transition ${enabled ? "bg-violet-600" : "bg-slate-300"
                    }`}
            >
                <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${enabled ? "left-[18px]" : "left-0.5"
                        }`}
                />
            </button>
        </div>
    );
}

function SessionRow({
    icon,
    device,
    detail,
    location,
    active,
    current = false,
}: {
    icon: React.ReactNode;
    device: string;
    detail: string;
    location: string;
    active: string;
    current?: boolean;
}) {
    return (
        <tr>
            <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                    <span className="text-slate-500">{icon}</span>
                    <div>
                        <p className="font-semibold text-slate-800">{device}</p>
                        <p className="mt-1 text-[10px] text-slate-500">{detail}</p>
                    </div>
                </div>
            </td>
            <td className="px-4 py-4 text-slate-500">
                <span className="flex items-center gap-1">
                    <MapPin size={12} />
                    {location}
                </span>
            </td>
            <td className="px-4 py-4 text-slate-500">{active}</td>
            <td className="px-4 py-4">
                {current ? (
                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-600">
                        Current
                    </span>
                ) : (
                    <span className="text-slate-500">Active</span>
                )}
            </td>
        </tr>
    );
}
