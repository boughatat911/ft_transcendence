"use client";

import type { Metadata } from 'next';
import { useContext, useEffect, type ReactNode } from 'react';
import '../globals.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { ToastProvider } from '@/components/ui/ToastProvider';


export default function ProtectedPageLayout({ children }: { children: ReactNode }) {
  const { isLoggedIn, isAuthLoaded, hasOrg, authUser } = useContext(AuthContext);

  const router = useRouter()
  const isCreateOrgPage = usePathname() === '/create-org'

  useEffect(() => {

    if (!isAuthLoaded) {
      return ;
    }

    if (!isLoggedIn) {
      router.replace("/signin");
      return ;
    }

    if (hasOrg === false && !isCreateOrgPage) {
      router.replace("/create-org")
      return ;
    }
    else if (hasOrg === true && isCreateOrgPage) {
      router.replace('/dashboard')
      return ;
    }

    async function sendHeartbeat() {
      if (document.visibilityState !== "visible") {
        return;
      }

      try {
        await fetch(
          "/api/employee/heartbeat",
          {
            method: "POST",
            credentials: "include",
          }
        );
        } catch (error) {
        console.error("Heartbeat failed", error);
      }
    }

    sendHeartbeat();

    const interval = setInterval(
      sendHeartbeat,
      30000
    );

  return () => clearInterval(interval);



  }, [isLoggedIn, isAuthLoaded, hasOrg, router])

  // console.log("==== protected page render ====")
  // console.log("is auth loaded", isAuthLoaded)
  // console.log("is logged in", isLoggedIn)
  // console.log("has org", hasOrg)
  // console.log("auth user", authUser)

  if (!isAuthLoaded) {
    return null
  }

  if (!isLoggedIn) {
    return null
  }

  if (hasOrg === false && !isCreateOrgPage) {
    return null;
  }
  else if (hasOrg === true && isCreateOrgPage) {
    return null;
  }

  return (
    <ToastProvider>
     {/* //   <DashboardShell> */}
      //  {/* <h1 className='font-xl bg-red-500'>ProtectedPageLayout</h1> */}
        {children}
     {/* //   </DashboardShell> */}
    </ToastProvider>
  );
}
