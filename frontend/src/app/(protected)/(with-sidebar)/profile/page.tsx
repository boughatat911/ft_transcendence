"use client";

import { AuthContext } from "@/contexts/AuthContext";
import { useContext, useEffect, useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import Link from "next/link";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import {
    Settings,
    UserRound,
    Building2,
    Mail,
    Phone,
    MapPin,
    ShieldCheck,
    X,
} from "lucide-react";
import { Organization } from "@/types/profile";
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
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || t("misc.notProvided")}</p>
            </div>
        </div>
    );
}

export default function Profile() {
    const { t } = useTranslation();
    const context = useContext(AuthContext);
    const user = context?.authUser;

    const [organization, setOrganization] = useState<Organization | null>(null);
    const [loading, setLoading] = useState(false);
    const [orgError, setOrgError] = useState(false);
    const { toast } = useToast();
    const organizationId = user?.organization_id;
    const [showPhoto, setShowPhoto] = useState(false);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '/api';

    useEffect(() => {
        if (!organizationId) return;

        const controller = new AbortController();

        async function fetchOrganization() {
            try {
                setLoading(true);
                setOrgError(false);

                const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? '/api';

                const response = await fetch(
                    `${apiUrl}/organization/${organizationId}`,
                    {
                        signal: controller.signal,
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    throw new Error(t("misc.failedFetchOrganization"));
                }

                const data = await response.json();
                setOrganization(data);
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.name !== "AbortError"
                ) {
                    toast(t("misc.couldNotLoadOrg"), "error");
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
            <div className="flex min-h-60 items-center justify-center">
                <BouncingDots className="w-16 text-indigo-600" />
                <p className="mt-4 text-xs font-medium text-slate-400">{t("misc.loadingProfile")}</p>
            </div>
        );
    }

    const fullname = user.FullName ?? t("misc.userFallback");
    const initials = fullname
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part: string) => part[0].toUpperCase())
        .join('');

    const personalInfo = [
        {
            label: t("misc.fullName"),
            value: fullname,
            icon: UserRound
        },
        {
            label: t("misc.emailAddress"),
            value: user.email,
            icon: Mail
        },
        {
            label: t("misc.userPhoneNumber"),
            value: user.phoneNumber,
            icon: Phone
        },
        {
            label: t("misc.role"),
            value: user.role ? roleLabel(user.role, t) : user.role,
            icon: ShieldCheck
        }
    ];

    const organizationInfo = [
        {
            label: t("misc.organizationName"),
            value: organization?.organization_name,
            icon: Building2
        },
        {
            label: t("misc.organizationPhoneNumber"),
            value: organization?.phoneNumber,
            icon: Phone
        },
        {
            label: t("misc.city"),
            value: organization?.city,
            icon: MapPin
        },
        {
            label: t("misc.address"),
            value: organization?.address,
            icon: MapPin
        }
    ];

    return (
        <div className="space-y-6 pb-8">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">{t("misc.myProfile")}</h1>
                    <p className="mt-1 text-sm text-slate-500">{t("misc.myProfileSubtitle")}</p>
                </div>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
                    <div className="relative size-24 shrink-0 group">
                        <div className="flex size-full items-center justify-center overflow-hidden rounded-full border-4 border-violet-100 bg-violet-600 text-3xl font-bold text-white">
                            {user.profile_picture ? (
                                <img
                                    src={user.profile_picture}
                                    alt={t("misc.profilePicture")}
                                    className="size-full object-cover"
                                />
                            ) : (
                                initials || 'U'
                            )}
                        </div>
                        {user.profile_picture && (
                            <button
                                type="button"
                                onClick={() => setShowPhoto(true)}
                                className="absolute inset-0 flex items-center justify-center rounded-full bg-black/0 opacity-0 transition-all group-hover:bg-black/40 group-hover:opacity-100 cursor-pointer"
                            >
                                <span className="text-xs font-semibold text-white drop-shadow">{t("misc.seePhoto")}</span>
                            </button>
                        )}
                    </div>

                    <div className="text-center sm:text-left">
                        <h2 className="text-lg font-bold text-slate-900">{fullname}</h2>

                        <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                            <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
                                {user.role ? roleLabel(user.role, t) : t("misc.member")}
                            </span>

                            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                {t("misc.activeAccount")}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Profile information */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-4">
                    <h3 className="text-sm font-bold text-slate-900">{t("misc.profileInformation")}</h3>
                    <p className="mt-1 text-xs text-slate-500">{t("misc.profileInformationSub")}</p>
                </div>

                <div className="grid gap-x-8 gap-y-7 p-5 sm:grid-cols-2">
                    {personalInfo.map((item) => (
                        <InfoItem key={item.label} label={item.label} value={item.value} icon={item.icon} />
                    ))}

                    {organizationInfo.map((item) => (
                        <InfoItem key={item.label} label={item.label} value={item.value} icon={item.icon} />
                    ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                    <div>
                        <p className="text-sm font-semibold text-slate-800">{t("misc.needUpdateInfo")}</p>
                        <p className="mt-1 text-xs text-slate-500">
                            {t("misc.manageInSettings")}
                        </p>
                    </div>

                    <Link
                        href="./settings"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-600"
                    >
                        <Settings size={14} />
                        {t("misc.updateInformation")}
                    </Link>
                </div>
            </section>

            {showPhoto && user.profile_picture && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
                    onClick={() => setShowPhoto(false)}
                >
                    <div className="relative max-h-[90vh] max-w-[90vw]" onClick={(e) => e.stopPropagation()}>
                        <button
                            type="button"
                            onClick={() => setShowPhoto(false)}
                            className="absolute -right-3 -top-3 z-10 flex size-8 items-center justify-center rounded-full bg-white text-slate-700 shadow-lg hover:bg-slate-100"
                        >
                            <X size={18} />
                        </button>

                        <img
                            src={user.profile_picture}
                            alt={t("misc.profilePicture")}
                            className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
