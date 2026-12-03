'use client';

import { AuthContext } from '@/contexts/AuthContext';
import {
  Menu,
  Search,
  Zap,
  Bell,
  User,
  Settings,
  SquareArrowLeftExit,
  Route,
} from 'lucide-react';
import { useContext } from 'react';
import { autoPalette } from 'recharts';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from 'next/link';

import { useRouter } from 'next/navigation';

interface TopbarProps {
  onToggleSidebar: () => void;
}

export default function Topbar({ onToggleSidebar }: TopbarProps) {

  const { authUser, logout } = useContext(AuthContext)
  const router = useRouter();

  const arr = authUser.FullName.toUpperCase().split(' ')
  const useName = arr[0][0];

  const handleLogout = async () => {
    try {
      await logout();

      router.replace("/signin");
    } catch(error) {
      console.log("Logout failed", error);
    }
  }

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


        <DropdownMenu>
          <DropdownMenuTrigger className="topbar-user-btn" aria-label="User menu">
            {useName}
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side="bottom"
            align="end"
            className={"p-2 gap-1"}
            sideOffset={16}
            alignOffset={0}
          >
            <DropdownMenuItem>
              <Link href={"./profile/"} className='flex items-center gap-2'>
                <User />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem   >
              <Link href="./settings" className="flex items-center gap-2">
                <Settings size={16} />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleLogout}
              className="cursor-pointer text-red-500"
            >
              <SquareArrowLeftExit size={16} />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
