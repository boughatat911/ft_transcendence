"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Building2,
    Users,
    LogOut,
    ShieldCheck,
    MessageSquare,
    X,
    BarChart3,
} from "lucide-react";
import Logo from "@/components/logo/logo";
import { AuthContext } from "@/contexts/AuthContext";

import { Ticket } from "lucide-react";
import { useContext } from "react";
import { useTranslation } from "@/i18n/TranslationContext";

const navigation = [
    { key: "super.overview", href: "/super-admin", icon: LayoutDashboard },
    { key: "super.organizations", href: "/super-admin/organizations", icon: Building2 },
    { key: "super.users", href: "/super-admin/users", icon: Users },
    { key: "super.messages", href: "/super-admin/messages", icon: MessageSquare },
    { key: "super.tickets", href: "/super-admin/tickets", icon: Ticket },
    { key: "super.pageStatus", href: "/super-admin/status", icon: BarChart3 },
];

type SuperAdminSidebarProps = {
    mobileOpen: boolean;
    onClose: () => void;
};

export default function SuperAdminSidebar({
    mobileOpen,
    onClose,
}: SuperAdminSidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useContext(AuthContext);
    const { t } = useTranslation();

    const handleLogout = async () => {
        try {
            await logout();

            router.replace("/signin");
        } catch (error) {
            console.log("Logout failed", error);
        }
    }

    return (
        <>
            {/* Mobile overlay */}
            {mobileOpen && (
                <button
                    type="button"
                    aria-label={t("super.closeSidebar")}
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
                />
            )}

            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    w-72 max-w-[85vw] h-dvh
                    flex flex-col
                    bg-[var(--sidebar)]
                    border-r border-[var(--sidebar-border)]
                    text-[var(--sidebar-foreground)]
                    transition-transform duration-300 ease-in-out
                    lg:static lg:z-auto lg:w-64 lg:max-w-none
                    lg:h-full lg:translate-x-0 lg:shrink-0
                    ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
                `}
            >
                {/* Logo */}
                <div className="h-20 min-h-20 px-6 flex items-center justify-between border-b border-[var(--sidebar-border)]">
                    <Logo collapsed={false} theme="light" />

                    <button
                        type="button"
                        onClick={onClose}
                        className="lg:hidden p-2 rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--sidebar-accent)] transition"
                        aria-label={t("super.closeSidebar")}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Section title */}
                <div className="px-5 pt-8 pb-3">
                    <p className="text-[10px] font-bold tracking-[0.15em] text-[var(--muted-foreground)] uppercase">
                        {t("super.platform")}
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
                    {navigation.map((item) => {
                        const Icon = item.icon;

                        const active =
                            item.href === "/super-admin"
                                ? pathname === item.href
                                : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all ${active
                                    ? "bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)]"
                                    : "text-[var(--muted-foreground)] hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-foreground)]"
                                    }`}
                            >
                                <Icon size={19} className="shrink-0" />
                                <span>{t(item.key)}</span>

                                {active && (
                                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--sidebar-primary)]" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom section */}
                <div className="p-3 border-t border-[var(--sidebar-border)]">
                    <div className="flex items-center gap-3 px-3 py-3 mb-2 rounded-xl bg-[var(--sidebar-accent)]">
                        <div className="w-9 h-9 shrink-0 rounded-lg bg-[var(--secondary)] flex items-center justify-center">
                            <ShieldCheck
                                size={19}
                                className="text-[var(--foreground)]"
                            />
                        </div>

                        <div className="min-w-0">
                            <p className="text-sm font-semibold">
                                {t("super.superAdmin")}
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">
                                {t("super.platformOwner")}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-[var(--muted-foreground)] hover:text-[var(--destructive)] hover:bg-[var(--destructive)]/10 transition-colors"
                    >
                        <LogOut size={19} className="shrink-0" />
                        {t("super.signOut")}
                    </button>
                </div>
            </aside>
        </>
    );
}
