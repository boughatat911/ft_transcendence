"use client";

import { usePathname } from "next/navigation";
import { useTranslation } from "@/i18n/TranslationContext";
import LanguageSwitcher from "@/components/shared/LanguageSwitcher";

export default function SuperAdminTopbar() {
    const pathname = usePathname();
    const { t } = useTranslation();

    const title =
        pathname === "/super-admin"
            ? t("super.overview")
            : pathname.startsWith("/super-admin/organizations")
                ? t("super.organizations")
                : pathname.startsWith("/super-admin/messages")
                    ? t("super.messages")
                    : pathname.startsWith("/super-admin/users")
                        ? t("super.users")
                        : pathname.startsWith("/super-admin/logs")
                            ? t("super.pageStatus")
                            : t("super.platform");

    return (
        <header className="h-20 shrink-0 flex items-center justify-between px-6 lg:px-8 bg-[var(--background)] border-b border-[var(--border)]">
            <div>
                <h2 className="text-lg font-semibold text-[var(--foreground)]">
                    {title}
                </h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                    {t("super.managePlatform")}
                </p>
            </div>
            <div className="flex items-center gap-2">
                <LanguageSwitcher compact />
            </div>
        </header>
    );
}