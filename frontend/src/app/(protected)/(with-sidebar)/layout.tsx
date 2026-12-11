"use client";

import { useContext, type ReactNode } from 'react';
import '../../globals.css';
// import '@/components/ExternelTools/RubberSegmentComponent/RubberSegment.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext } from '@/contexts/AuthContext';
import DocumentTitle from '@/i18n/DocumentTitle';


export default function WithSidebarPageLayout({ children }: { children: ReactNode }) {
  const { hasOrg } = useContext(AuthContext)

  if (!hasOrg) {
    return null
  }

  return (
    <DashboardShell>
      <DocumentTitle />
      {children}
    </DashboardShell>
  );
}
