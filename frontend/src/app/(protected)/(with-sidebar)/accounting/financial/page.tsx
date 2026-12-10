import type { Metadata } from 'next';
import { financialSection } from '@/data/accountingSections';
import SectionPageHeader from '@/components/accounting/SectionPageHeader';
import FinancialLoader from '@/components/accounting/financial/FinancialLoader';
import OpeningBalanceGate from '@/components/accounting/OpeningBalanceGate';

export const metadata: Metadata = {
    title: 'Financial management   SellerFlow',
    description: financialSection.description
};

export const dynamic = 'force-dynamic';

export default function FinancialManagementPage() {
    return (
        <>
            <SectionPageHeader section={financialSection} />
            <OpeningBalanceGate isHomePage={false}>
                <FinancialLoader />
            </OpeningBalanceGate>
        </>
    );
}
