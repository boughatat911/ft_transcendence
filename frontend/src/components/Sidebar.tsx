'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutGrid,
  TrendingUp,
  Sparkles,
  Wallet,
  ShoppingCart,
  Box,
  Truck,
  Receipt,
  Users,
  Settings,
  HelpCircle,
  type LucideIcon,
} from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import Logo from './logo/logo';

interface NavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  dot?: boolean;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navSections: NavSection[] = [
  {
    label: 'OVERVIEW',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
      { name: 'Accounting', href: '/accounting', icon: TrendingUp },
      { name: 'AI Assistant', href: '/ai-assistant', icon: Sparkles, dot: true },
    ],
  },
  {
    label: 'OPERATIONS',
    items: [
      { name: 'Caisse', href: '/caisse', icon: Wallet },
      { name: 'Sales & Orders', href: '/sales', icon: ShoppingCart },
      { name: 'Inventory', href: '/inventory', icon: Box },
      { name: 'Purchases', href: '/purchases', icon: Truck },
      { name: 'Expenses', href: '/expenses', icon: Receipt },
      { name: 'Employees', href: '/employees', icon: Users },
    ],
  },
  {
    label: 'WORKSPACE',
    items: [
      { name: 'Settings', href: '/settings', icon: Settings },
      { name: 'Help & Support', href: '/help', icon: HelpCircle },
    ],
  },
];

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  const { authUser, isAuthLoaded } = useContext(AuthContext)

  if (!isAuthLoaded || !authUser) {
    return (
      <>
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
          <Logo collapsed={collapsed} theme='light' />
          <nav className="sidebar-nav">
            {navSections.map((section) => (
              <div key={section.label} className="sidebar-section">
                <div className="sidebar-section-label">{section.label}</div>
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.href || pathname.startsWith(item.href + '/');
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`sidebar-nav-item${isActive ? ' active' : ''}`}
                    >
                      <span className="sidebar-nav-item-icon">
                        <Icon />
                      </span>
                      <span className="sidebar-nav-item-text">{item.name}</span>
                      {item.badge && (
                        <span className="sidebar-nav-item-badge"></span>
                      )}
                      {item.dot && <span className="sidebar-nav-item-dot" />}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-user">
              <div className="sidebar-user-avatar">...</div>
              <div className="sidebar-user-info">
                <div className="sidebar-user-name">Loading...</div>
                <div className="sidebar-user-role">Loading...</div>
              </div>
            </div>
          </div>
        </aside>
        <div
          className="sidebar-overlay"
          onClick={onToggle}
        />
      </>
    );
  }

  const arr = authUser.FullName.toUpperCase().split(' ')
  const useName = arr[0][0] + (arr[1]?.[0] || '');
  return (
    <>
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${collapsed ? 'open' : ''}`}>
        <Logo collapsed={collapsed} theme='light' />
        <nav className="sidebar-nav">
          {navSections.map((section) => (
            <div key={section.label} className="sidebar-section">
              <div className="sidebar-section-label">{section.label}</div>
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(item.href + '/');
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`sidebar-nav-item${isActive ? ' active' : ''}`}
                  >
                    <span className="sidebar-nav-item-icon">
                      <Icon />
                    </span>
                    <span className="sidebar-nav-item-text">{item.name}</span>
                    {item.badge && (
                      <span className="sidebar-nav-item-badge"></span>
                    )}
                    {item.dot && <span className="sidebar-nav-item-dot" />}
                  </Link>
                );
              }

              )}
            </div>
          ))}
        </nav>

        {/* User Footer */}
        {/* <div className="sidebar-footer">
          <Link className='sidebar-user' href="/profile" >
            <div className="sidebar-user-avatar">{useName}</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{authUser.FullName.toUpperCase()}</div>
              <div className="sidebar-user-role">{authUser.role}</div>
            </div>
          </Link>
        </div> */}
      </aside>
      <div
        className={`sidebar-overlay${collapsed ? ' visible' : ''}`}
        onClick={onToggle}
      />
    </>
  );
}
