'use client';

import { AuthContext } from '@/contexts/AuthContext';
import {
  Menu,
  User,
  Settings,
  SquareArrowLeftExit,
} from 'lucide-react';
import { useContext, useState } from 'react';
import Link from 'next/link';

import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from '@/i18n/TranslationContext';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';

interface TopbarProps {
  onToggleSidebar: () => void;
}
export default function Topbar({ onToggleSidebar }: TopbarProps) {
  const { t } = useTranslation();
  const { authUser, logout } = useContext(AuthContext)
  const router = useRouter();

  const arr = authUser.FullName.toUpperCase().split(' ')
  const useName = arr[0][0] + (arr[1]?.[0] || '');

  const handleLogout = async () => {
    try {
      await logout();

      router.replace("/signin");
    } catch (error) {
      console.log("Logout failed", error);
    }
  }
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="topbar-hamburger"
          onClick={onToggleSidebar}
          aria-label={t("nav.toggleSidebar")}
        >
          <Menu size={20} />
        </button>
      </div>

      <div className="topbar-right ">
        <LanguageSwitcher compact />
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            onBlur={(e) => {
              if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) {
                setIsOpen(false);
              }
            }}
            className="topbar-user-btn flex items-center gap-2"
            aria-expanded={isOpen}
            aria-haspopup="menu"
          >
            {authUser.profile_picture ? (
              <img
                src={authUser.profile_picture}
                alt={t("nav.profile")}
                className="size-full object-cover rounded-full"
              />
            ) : (
              useName
            )}
          </button>

          <div
            className={`
      absolute right-0 top-full mt-4 w-48 rounded-lg
      border border-gray-200 bg-white p-2 shadow-lg z-50
      origin-top-right
      transition-all duration-100 ease-out
      ${isOpen
                ? "opacity-100 translate-y-0 scale-100 visible"
                : "opacity-0 -translate-y-2 scale-95 invisible pointer-events-none"
              }
    `}
            role="menu"
            inert={!isOpen ? true : undefined}
          >
            <Link
              href="/profile"
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${path === "/profile"
                ? "bg-[#4f39f6] text-white font-semibold"
                : "text-gray-700 hover:border "
                }`}
              role="menuitem"
              tabIndex={isOpen ? 0 : -1}
            >
              <User size={16} />
              {t("nav.profile")}
            </Link>

            <Link
              href="/settings"
              onClick={() =>
                setIsOpen(false)}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${path === "/settings"
                ? "bg-[#4f39f6] text-white font-semibold"
                : "text-gray-700"
                }`}
              role="menuitem"
              tabIndex={isOpen ? 0 : -1}
            >
              <Settings size={16} />
              {t("nav.settings")}
            </Link>

            <button
              onClick={() => {
                setIsOpen(false);
                handleLogout();
              }}
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-500"
              role="menuitem"
              tabIndex={isOpen ? 0 : -1}
            >
              <SquareArrowLeftExit size={16} />
              {t("nav.logout")}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
