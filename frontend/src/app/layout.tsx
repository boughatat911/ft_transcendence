import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import DashboardShell from '@/components/DashboardShell';
import { AuthContext, AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/components/ui/ToastProvider';

export const metadata: Metadata = {
    title: 'SellerFlow — Business Management Dashboard',
    description:
        'SellerFlow helps you manage your business operations including sales, inventory, expenses, and employees in one unified dashboard.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        // <html lang="en" className="scroll-smooth">
        <html lang="en" data-scroll-behavior="smooth">
            <body>
                {/* <ToastProvider> */}
                <AuthProvider>
                    {/* <h1 className='font-xl bg-blue-500'>RootLayout</h1> */}
                    {children}
                </AuthProvider>
                {/* </ToastProvider> */}
            </body>
        </html>
    );
}
