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
import { useApiCall } from "@/lib/APICall";
import Logo from "@/components/logo/logo";

import { Ticket } from "lucide-react";

const navigation = [
    { name: "Overview", href: "/super-admin", icon: LayoutDashboard },
    { name: "Organizations", href: "/super-admin/organizations", icon: Building2 },
    { name: "Users", href: "/super-admin/users", icon: Users },
    { name: "Messages", href: "/super-admin/messages", icon: MessageSquare },
    { name: "Tickets", href: "/super-admin/tickets", icon: Ticket },
    { name: "Page Status", href: "/super-admin/status", icon: BarChart3 },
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
    const apiCall = useApiCall();

    const handleLogout = async () => {
        try {
            await apiCall("/api/users/auth/logout", {
                method: "POST",
                credentials: "include",
            });
            router.replace("/signin");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <>
            {/* Mobile overlay */}
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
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
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Section title */}
                <div className="px-5 pt-8 pb-3">
                    <p className="text-[10px] font-bold tracking-[0.15em] text-[var(--muted-foreground)] uppercase">
                        Platform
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
                                <span>{item.name}</span>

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
                                Super Admin
                            </p>
                            <p className="text-xs text-[var(--muted-foreground)]">
                                Platform Owner
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-[var(--muted-foreground)] hover:text-[var(--destructive)] hover:bg-[var(--destructive)]/10 transition-colors"
                    >
                        <LogOut size={19} className="shrink-0" />
                        Sign out
                    </button>
                </div>
            </aside>
        </>
    );
}
