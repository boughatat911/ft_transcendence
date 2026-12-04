'use client';

import { useContext, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { AuthContext } from '@/contexts/AuthContext';

export default function DashboardShell({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // const pathname = usePathname();

  const { isLoggedIn, authUser } = useContext(AuthContext)

  // On auth pages (sign in / sign up / login), do not render the dashboard sidebar and topbar
  // const isAuthPage =
  //   pathname === '/signin' ||
  //   pathname === '/login' ||
  //   pathname === '/signup'||
  //   pathname === '/forgot-password' ||
  //   pathname === '/reset-password' ||
  //   pathname === '/create-org';

  // if (isAuthPage) {
  //   return <>{children}</>;
  // }

  // i add const pathname = usePathname();
  // const { authUser, isAuthLoaded } = useContext(AuthContext) on Sidbare


  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);

  return (
    <div className="app-layout">
      <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
      <div className={`main-wrapper${sidebarCollapsed ? ' sidebar-collapsed' : ''}`}>
        <Topbar onToggleSidebar={toggleSidebar} />
        <main className="main-content">
          {/* <h1>{isLoggedIn ? "User is logged in" : "User is not logged"}</h1> */}
          {/* <h1>{authUser ? `Authenticated username is ${authUser.FullName}!` : "There's not authenticated user to show!"}</h1> */}
          {children}
        </main>
      </div>
    </div>
  );
}
