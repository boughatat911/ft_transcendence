"use client";

import type { Metadata } from 'next';
import { useContext, useEffect, type ReactNode } from 'react';
import '../globals.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';


export default function PublicPageLayout({ children }: { children: ReactNode }) {
  const { isLoggedIn, isAuthLoaded } = useContext(AuthContext)
  const router = useRouter()

  useEffect(() => {
    if (isAuthLoaded && isLoggedIn) {
      router.replace("/dashboard");
    }
  }, [isAuthLoaded, isLoggedIn, router]);

  if (!isAuthLoaded) {
    return null;
  }

  if (isLoggedIn) {
    return null;
  }

  return (
    <>
        {/* <h1 className='font-xl bg-green-500'>PublicPageLayout</h1> */}
        {children}
    </>
  );
}
