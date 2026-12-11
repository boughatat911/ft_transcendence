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
import { useTranslation } from '@/i18n/TranslationContext';

interface NavItem {
  nameKey: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  dot?: boolean;
}

interface NavSection {
  labelKey: string;
  items: NavItem[];
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navSections: NavSection[] = [
  {
    labelKey: 'nav.overview',
    items: [
      { nameKey: 'nav.dashboard', href: '/dashboard', icon: LayoutGrid },
      { nameKey: 'nav.accounting', href: '/accounting', icon: TrendingUp },
      { nameKey: 'nav.aiAssistant', href: '/ai-assistant', icon: Sparkles, dot: true },
    ],
  },
  {
    labelKey: 'nav.operations',
    items: [
      { nameKey: 'nav.caisse', href: '/caisse', icon: Wallet },
      { nameKey: 'nav.salesOrders', href: '/sales', icon: ShoppingCart },
      { nameKey: 'nav.inventory', href: '/inventory', icon: Box },
      { nameKey: 'nav.purchases', href: '/purchases', icon: Truck },
      { nameKey: 'nav.expenses', href: '/expenses', icon: Receipt },
      { nameKey: 'nav.employees', href: '/employees', icon: Users },
    ],
  },
  {
    labelKey: 'nav.workspace',
    items: [
      { nameKey: 'nav.settings', href: '/settings', icon: Settings },
      { nameKey: 'nav.helpSupport', href: '/help', icon: HelpCircle },
    ],
  },
];

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useTranslation();

  const { authUser, isAuthLoaded } = useContext(AuthContext)

  if (!isAuthLoaded || !authUser) {
    return (
      <>
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
          <Logo collapsed={collapsed} theme='light' />
          <nav className="sidebar-nav">
            {navSections.map((section) => (
              <div key={section.labelKey} className="sidebar-section">
                <div className="sidebar-section-label">{t(section.labelKey)}</div>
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
                      <span className="sidebar-nav-item-text">{t(item.nameKey)}</span>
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
                <div className="sidebar-user-name">{t("common.loading")}</div>
                <div className="sidebar-user-role">{t("common.loading")}</div>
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
            <div key={section.labelKey} className="sidebar-section">
              <div className="sidebar-section-label">{t(section.labelKey)}</div>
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
                    <span className="sidebar-nav-item-text">{t(item.nameKey)}</span>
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
      </aside>
      <div
        className={`sidebar-overlay${collapsed ? ' visible' : ''}`}
        onClick={onToggle}
      />
    </>
  );
}
