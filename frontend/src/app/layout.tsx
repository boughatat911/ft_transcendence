import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext, AuthProvider } from '@/contexts/AuthContext';

export const metadata: Metadata = {
  title: 'SellerFlow — Business Management Dashboard',
  description:
    'SellerFlow helps you manage your business operations including sales, inventory, expenses, and employees in one unified dashboard.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <DashboardShell>{children}</DashboardShell>
        </AuthProvider>
      </body>
    </html>
  );
}
