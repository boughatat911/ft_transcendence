"use client";

import type { Metadata } from 'next';
import { useContext, useEffect, type ReactNode } from 'react';
import '../globals.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { ToastProvider } from '@/components/ui/ToastProvider';


export default function ProtectedPageLayout({ children }: { children: ReactNode }) {
  const { isLoggedIn, isAuthLoaded, hasOrg } = useContext(AuthContext);
  const router = useRouter()

  useEffect(() => {
    if (!isAuthLoaded){
      return ;
    }

    if (!isLoggedIn){
      router.push("/signin");
      return ;
    }

    if (!hasOrg) {
      console.log("found out hasOrg in dashboard is false, pushing /create-org")
      router.push("/create-org")
      return ;
    }

  }, [isLoggedIn, isAuthLoaded, hasOrg, router])

  if (!isAuthLoaded) {
    return null
  }

  if (!isLoggedIn) {
    return null
  }

  if (!hasOrg) {
    return null
  }

  return (
    <ToastProvider>
      <DashboardShell>
        {/* <h1 className='font-xl bg-red-500'>ProtectedPageLayout</h1> */}
        {children}
      </DashboardShell>
    </ToastProvider>
  );
}
