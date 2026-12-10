import type { Metadata } from 'next';
import LegalPage from '@/components/legal/LegalPage';
import { privacyPolicy } from '@/data/legal/privacy';

export const metadata: Metadata = {
    title: 'Privacy Policy   SellerFlow',
    description: privacyPolicy.description
};

export default function PrivacyPage() {
    return <LegalPage doc={privacyPolicy} related={{ label: 'Terms of Service', href: '/terms' }} />;
}
