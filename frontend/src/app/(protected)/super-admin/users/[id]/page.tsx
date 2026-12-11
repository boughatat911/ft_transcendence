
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
import { useTranslation } from "@/i18n/TranslationContext";

const ROLE_LABEL_KEYS: Record<string, string> = {
    admin: "employees.admin",
    manager: "super.managerRole",
    cachier: "employees.cashier",
    accountant: "employees.accountant",
    super_admin: "super.superAdmin",
};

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
    const { t, locale } = useTranslation();
    const intlLocale = locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : 'en-US';
    const formatDate = (value: string | null) => {
        if (!value) return t('super.neverLabel');
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return t('super.notAvailableShort');
        return date.toLocaleString(intlLocale, {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };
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
                throw new Error(data?.message || t("super.failedLoadUserDetails"));
            }

            const data: PlatformUser = await response.json();
            setUser(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : t("super.somethingWentWrong")
            );
        } finally {
            setLoading(false);
        }
    }, [id, t]);

    useEffect(() => {
        if (id) fetchUser();
    }, [id, fetchUser]);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex items-center gap-3 text-sm text-[var(--muted-foreground)]">
                    <RefreshCw size={18} className="animate-spin" />
                    {t('super.loadingUserDetails')}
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
                    {t('super.backToUsers')}
                </Link>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
                    <CircleAlert
                        size={32}
                        className="mx-auto mb-3 text-[var(--destructive)]"
                    />
                    <h2 className="font-semibold text-[var(--foreground)]">
                        {t('super.unableLoadUser')}
                    </h2>
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                        {error || t('super.userNotFound')}
                    </p>

                    <button
                        onClick={fetchUser}
                        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-foreground)]"
                    >
                        <RefreshCw size={15} />
                        {t('common.retry')}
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
                        {t('super.backToUsers')}
                    </Link>

                    <h1 className="text-2xl font-bold text-[var(--foreground)]">
                        {t('super.userDetailsTitle')}
                    </h1>
                    <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                        {t('super.userDetailsSubtitle')}
                    </p>
                </div>

                <button
                    onClick={fetchUser}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--accent)]"
                >
                    <RefreshCw size={15} />
                    {t('super.refresh')}
                </button>
            </div>

            {/* User profile */}
            <section className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    {user.profile_picture ? (
                        <img
                            src={user.profile_picture}
                            alt={user.FullName || t('super.userColumn')}
                            className="h-20 w-20 rounded-full border border-[var(--border)] object-cover"
                        />
                    ) : (
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--primary)]">
                            <UserRound size={34} />
                        </div>
                    )}

                    <div className="min-w-0 flex-1">
                        <h2 className="text-xl font-bold text-[var(--foreground)]">
                            {user.FullName || t('super.unnamedUser')}
                        </h2>
                        <p className="mt-1 break-all text-sm text-[var(--muted-foreground)]">
                            {user.email || t('super.noEmailProvided')}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-full bg-[var(--info-muted)] px-3 py-1 text-xs font-semibold capitalize text-[var(--info-foreground)]">
                                {ROLE_LABEL_KEYS[user.role] ? t(ROLE_LABEL_KEYS[user.role]) : user.role.replaceAll("_", " ")}
                            </span>

                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${isRemoved
                                    ? "bg-[var(--destructive-muted)] text-[var(--destructive)]"
                                    : "bg-[var(--success-muted)] text-[var(--success)]"
                                    }`}
                            >
                                {isRemoved ? t('super.removedBadge') : t('common.active')}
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
                                    ? t('super.verifiedBadge')
                                    : t('super.notVerifiedBadge')}
                            </span>
                        </div>
                    </div>

                    <div className="text-sm text-[var(--muted-foreground)] sm:text-right">
                        <p className="text-xs">{t('super.userIdShort')}</p>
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
                            {t('super.personalInfo')}
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)]">
                            {t('super.userContactDetails')}
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoItem
                        icon={UserRound}
                        label={t('auth.fullName')}
                        value={user.FullName || t('super.notProvided')}
                    />
                    <InfoItem
                        icon={Mail}
                        label={t('super.emailAddressLabel')}
                        value={user.email || t('super.notProvided')}
                    />
                    <InfoItem
                        icon={Phone}
                        label={t('super.phoneNumberLabel')}
                        value={user.phoneNumber || t('super.notProvided')}
                    />
                    <InfoItem
                        icon={ShieldCheck}
                        label={t('profile.accountRole')}
                        value={ROLE_LABEL_KEYS[user.role] ? t(ROLE_LABEL_KEYS[user.role]) : user.role.replaceAll("_", " ")}
                    />
                    <InfoItem
                        icon={BadgeCheck}
                        label={t('super.verificationLabel')}
                        value={user.isAccountVerified ? t('super.verifiedBadge') : t('super.notVerifiedBadge')}
                    />
                    <InfoItem
                        icon={CalendarDays}
                        label={t('super.registrationDate')}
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
                            {t('super.organizationColumn')}
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)]">
                            {t('super.organizationSectionSub')}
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
                                    {t('super.organizationIdLabel', { id: user.organization.id })}
                                </p>
                            </div>

                            <Link
                                href={`/super-admin/organizations/${user.organization.id}`}
                                className="text-sm font-medium text-[var(--primary)] hover:underline"
                            >
                                {t('super.viewOrganization')}
                            </Link>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            <InfoItem
                                icon={Phone}
                                label={t('super.orgPhoneLabel')}
                                value={user.organization.phoneNumber || t('super.notProvided')}
                            />
                            <InfoItem
                                icon={MapPin}
                                label={t('super.cityLabel')}
                                value={user.organization.city || t('super.notProvided')}
                            />
                            <InfoItem
                                icon={MapPin}
                                label={t('super.addressLabel')}
                                value={user.organization.address || t('super.notProvided')}
                            />
                            <InfoItem
                                icon={Globe}
                                label={t('super.currencyLabel')}
                                value={user.organization.currency || t('super.notProvided')}
                            />
                            <InfoItem
                                icon={Globe}
                                label={t('super.languageLabel')}
                                value={user.organization.language || t('super.notProvided')}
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
                            {t('super.noOrgAssociated')}
                        </p>
                        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                            {t('super.noOrgBelong')}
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
                            {t('super.accountActivity')}
                        </h2>
                        <p className="text-xs text-[var(--muted-foreground)]">
                            {t('super.accountTimestampsSub')}
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <InfoItem
                        icon={CalendarDays}
                        label={t('common.createdAt')}
                        value={formatDate(user.createDat)}
                    />
                    <InfoItem
                        icon={RefreshCw}
                        label={t('common.lastUpdated')}
                        value={formatDate(user.updateDat)}
                    />
                    <InfoItem
                        icon={Clock}
                        label={t('super.lastSeenLabel')}
                        value={formatDate(user.lastseen)}
                    />
                    {user.removed_at && (
                        <InfoItem
                            icon={CircleAlert}
                            label={t('super.removedAtLabel')}
                            value={formatDate(user.removed_at)}
                        />
                    )}
                </div>
            </section>
        </div>
    );
}
