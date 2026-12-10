import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';

import '@/components/ExternelTools/RubberSegmentComponent/RubberSegment.css';

export const metadata: Metadata = {
    title: 'SellerFlow   Business Management Dashboard',
    description:
        'SellerFlow helps you manage your business operations including sales, inventory, expenses, and employees in one unified dashboard.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en" data-scroll-behavior="smooth">
            <body>
                <AuthProvider>{children}</AuthProvider>
            </body>
        </html>
    );
}
