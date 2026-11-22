"use client";

import { useContext, type ReactNode } from 'react';
import '../../globals.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext } from '@/contexts/AuthContext';


export default function WithSidebarPageLayout({ children }: { children: ReactNode }) {
  const { hasOrg } = useContext(AuthContext)

  if (!hasOrg) {
    return null
  }
  
  return (
    <DashboardShell>
      <h1 className='font-xl bg-red-500'>WithSidebarPageLayout</h1>
      {children}
    </DashboardShell>
  );
}
