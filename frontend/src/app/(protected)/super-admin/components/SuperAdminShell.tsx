
"use client";

import { ReactNode, useState } from "react";
import { Menu } from "lucide-react";
import { useTranslation } from "@/i18n/TranslationContext";
import SuperAdminSidebar from "./SuperAdminSidebar";
import SuperAdminTopbar from "./SuperAdminTopbar";

export default function SuperAdminShell({
    children,
}: {
    children: ReactNode;
}) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { t } = useTranslation();

    return (
        <div className="flex h-dvh overflow-hidden bg-[var(--background)]">
            <SuperAdminSidebar
                mobileOpen={mobileOpen}
                onClose={() => setMobileOpen(false)}
            />

            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                {/* Mobile header */}
                <div className="lg:hidden h-16 min-h-16 flex items-center gap-3 px-4 bg-[var(--card)] border-b border-[var(--border)]">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        className="p-2 rounded-lg text-[var(--foreground)] hover:bg-[var(--accent)] transition"
                        aria-label={t("super.openNavigationMenu")}
                    >
                        <Menu size={22} />
                    </button>

                    <span className="font-semibold text-[var(--foreground)]">
                        {t("super.superAdmin")}
                    </span>
                </div>

                <SuperAdminTopbar />

                <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
