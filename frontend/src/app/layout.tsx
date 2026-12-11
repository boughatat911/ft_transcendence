import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import './globals.css';
import { AuthProvider } from '@/contexts/AuthContext';
import { TranslationProvider } from '@/i18n/TranslationContext';
import { isLocale, LOCALE_COOKIE, type Locale } from '@/i18n/locale';

import '@/components/ExternelTools/RubberSegmentComponent/RubberSegment.css';

export const metadata: Metadata = {
    title: 'SellerFlow   Business Management Dashboard',
    description:
        'SellerFlow helps you manage your business operations including sales, inventory, expenses, and employees in one unified dashboard.'
};

export default async function RootLayout({ children }: { children: ReactNode }) {
    const cookieStore = await cookies();
    const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
    const initialLocale: Locale = isLocale(cookieLocale) ? cookieLocale : 'en';

    return (
        <html lang={initialLocale} data-scroll-behavior="smooth">
            <body>
                <TranslationProvider initialLocale={initialLocale}>
                    <AuthProvider>{children}</AuthProvider>
                </TranslationProvider>
            </body>
        </html>
    );
}
