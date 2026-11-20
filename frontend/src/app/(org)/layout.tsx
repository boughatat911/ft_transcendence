"use client";

import type { Metadata } from 'next';
import { useContext, useEffect, type ReactNode } from 'react';
import '../globals.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';


export default function ProtectedPageLayout({ children }: { children: ReactNode }) {
  const { isLoggedIn, isAuthLoaded, hasOrg } = useContext(AuthContext);
  const router = useRouter()

  useEffect(() => {
    if (!isAuthLoaded){
      return ;
    }

    if (!isLoggedIn){
      router.push("/signin");
    }

    if (hasOrg) {
        router.push("/dashboard")
    }

  }, [isLoggedIn, isAuthLoaded, hasOrg])

  if (!isAuthLoaded) {
    return null
  }

  if (!isLoggedIn) {
    return null
  }

  if (hasOrg) {
    return null
  }

  return (
    <>
        {/* <h1 className='font-xl bg-red-500'>ProtectedPageLayout</h1> */}
        {children}
    </>
  );
}
