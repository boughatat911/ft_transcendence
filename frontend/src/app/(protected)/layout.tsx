"use client";

import type { Metadata } from 'next';
import { useContext, useEffect, type ReactNode } from 'react';
import '../globals.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { ToastProvider } from '@/components/ui/ToastProvider';


export default function ProtectedPageLayout({ children }: { children: ReactNode }) {
  const { isLoggedIn, isAuthLoaded, hasOrg, authUser } = useContext(AuthContext);
  const router = useRouter()

  useEffect(() => {
    // console.log("useEffect in ProtectedPageLayout")
    // console.log("isAuthLoaded", isAuthLoaded)
    // console.log("isLoggedIn", isLoggedIn)
    // console.log("hasOrg", hasOrg)
    // console.log("autUser", authUser)

    if (!isAuthLoaded){
      return ;
    }

    if (!isLoggedIn){
      router.push("/signin");
      return ;
    }

    if (hasOrg === false) {
      router.push("/create-org")
      return ;
    }
    // else if (hasOrg === true) {
    //   router.refresh()
    //   return ;
    // }

    async function sendHeartbeat() {
      if (document.visibilityState !== "visible") {
        return;
      }

      try {
        await fetch(
          "http://localhost:5000/employee/heartbeat",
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

  return (
    <ToastProvider>
     {/* //   <DashboardShell> */}
      //  {/* <h1 className='font-xl bg-red-500'>ProtectedPageLayout</h1> */}
        {children}
     {/* //   </DashboardShell> */}
    </ToastProvider>
  );
}
