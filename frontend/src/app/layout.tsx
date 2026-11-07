import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import DashboardShell from '@/components/DashboardShell';

export const metadata: Metadata = {
  title: 'SellerFlow — Business Management Dashboard',
  description:
    'SellerFlow helps you manage your business operations including sales, inventory, expenses, and employees in one unified dashboard.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DashboardShell>{children}</DashboardShell>
      </body>
    </html>
  );
}
