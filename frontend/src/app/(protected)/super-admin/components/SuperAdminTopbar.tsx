"use client";

import { usePathname } from "next/navigation";
import { Bell, Search } from "lucide-react";

export default function SuperAdminTopbar() {
    const pathname = usePathname();

    const title =
        pathname === "/super-admin"
            ? "Overview"
            : pathname.startsWith("/super-admin/organizations")
                ? "Organizations"
                : pathname.startsWith("/super-admin/messages")
                    ? "Messages"
                    : pathname.startsWith("/super-admin/users")
                        ? "Users"
                        : pathname.startsWith("/super-admin/logs")
                            ? "Page Status"
                            : "Platform";

    return (
        <header className="h-20 shrink-0 flex items-center justify-between px-6 lg:px-8 bg-[var(--background)] border-b border-[var(--border)]">
            <div>
                <h2 className="text-lg font-semibold text-[var(--foreground)]">
                    {title}
                </h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                    Manage and monitor your SellerFlow platform
                </p>
            </div>
        </header>
    );
}