'use client';

import { useContext, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { AuthContext } from '@/contexts/AuthContext';

export default function DashboardShell({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { isLoggedIn, authUser } = useContext(AuthContext)



  // i add const pathname = usePathname();
  // const { authUser, isAuthLoaded } = useContext(AuthContext) on Sidbare


  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);

  return (
    <div className="app-layout">
      <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
      <div className={`main-wrapper${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        <Topbar onToggleSidebar={toggleSidebar} />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
