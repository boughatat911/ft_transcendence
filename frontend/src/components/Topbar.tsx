'use client';

import {
  Menu,
  Search,
  Zap,
  Bell,
} from 'lucide-react';

interface TopbarProps {
  onToggleSidebar: () => void;
}

export default function Topbar({ onToggleSidebar }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="topbar-hamburger"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-search">
          <Search className="topbar-search-icon" />
          <input
            type="text"
            className="topbar-search-input"
            placeholder="Search products, orders, employees..."
          />
        </div>
      </div>

      <div className="topbar-right">
        {/* Language Switcher */}
        <div className="topbar-lang-switcher">
          <button className="topbar-lang-btn active">EN</button>
          <button className="topbar-lang-btn">FR</button>
          <button className="topbar-lang-btn">ع</button>
        </div>

        {/* Action Icons */}
        <button className="topbar-icon-btn" aria-label="Quick actions">
          <Zap size={18} />
        </button>

        <button className="topbar-icon-btn" aria-label="Notifications">
          <Bell size={18} />
          <span className="notification-dot" />
        </button>

        {/* User Avatar */}
        <button className="topbar-user-btn" aria-label="User menu">
          OF
        </button>
      </div>
    </header>
  );
}
