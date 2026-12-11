
"use client";

import { useContext, useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

import { AuthContext } from "@/contexts/AuthContext";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { OrgLocaleSync } from "@/i18n/OrgLocaleSync";

export default function ProtectedPageLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { isLoggedIn, isAuthLoaded, hasOrg, authUser } =
    useContext(AuthContext);

  const router = useRouter();
  const pathname = usePathname();
  const isCreatePasswordPage = pathname === "/create-password";
  const isCreateOrgPage = pathname === "/create-org";
  const isSuperAdmin = authUser?.role === "super_admin";
  const isSuperAdminPage = pathname.startsWith("/super-admin");

  useEffect(() => {
    if (!isAuthLoaded) return;

    if (!isLoggedIn) {
      router.replace("/signin");
      return;
    }

    // Super Admin must not access normal organization pages.
    if (isSuperAdmin && !isSuperAdminPage) {
      router.replace("/super-admin");
      return;
    }

    // Normal users must not access Super Admin pages.
    if (!isSuperAdmin && isSuperAdminPage) {
      router.replace("/dashboard");
      return;
    }

    if (
      !isSuperAdmin &&
      hasOrg === false &&
      !isCreateOrgPage &&
      !isCreatePasswordPage
    ) {
      router.replace("/create-org");
      return;
    }

    if (!isSuperAdmin && hasOrg === true && isCreateOrgPage) {
      router.replace("/dashboard");
      return;
    }

    async function sendHeartbeat() {
      if (document.visibilityState !== "visible") return;

      try {
        await fetch("/api/employee/heartbeat", {
          method: "POST",
          credentials: "include",
        });
      } catch (error) {
        console.error("Heartbeat failed", error);
      }
    }

    // Super Admin doesn't need the employee heartbeat.
    if (isSuperAdmin) return;

    sendHeartbeat();

    const interval = setInterval(sendHeartbeat, 30000);

    return () => clearInterval(interval);
  }, [
    isLoggedIn,
    isAuthLoaded,
    hasOrg,
    authUser,
    isSuperAdmin,
    isSuperAdminPage,
    isCreateOrgPage,
    pathname,
    router,
  ]);

  if (!isAuthLoaded || !isLoggedIn) return null;

  if (isSuperAdmin && !isSuperAdminPage) return null;

  if (!isSuperAdmin && isSuperAdminPage) return null;

  if (
    !isSuperAdmin &&
    hasOrg === false &&
    !isCreateOrgPage &&
    !isCreatePasswordPage
  ) return null;

  if (!isSuperAdmin && hasOrg === true && isCreateOrgPage) return null;

  return (
    <ToastProvider>
      <OrgLocaleSync />
      {children}
    </ToastProvider>
  );
}
