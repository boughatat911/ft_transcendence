import type { Metadata } from 'next';
import { generalSection } from '@/data/accountingSections';
import SectionPageHeader from '@/components/accounting/SectionPageHeader';
import GeneralAccountingLoader from '@/components/accounting/general/GeneralAccountingLoader';
import OpeningBalanceGate from '@/components/accounting/OpeningBalanceGate';

export const metadata: Metadata = {
    title: 'General accounting   SellerFlow',
    description: generalSection.description
};

export const dynamic = 'force-dynamic';

export default function GeneralAccountingPage() {
    return (
        <>
            <SectionPageHeader section={generalSection} />
            <OpeningBalanceGate isHomePage={false}>
                <GeneralAccountingLoader />
            </OpeningBalanceGate>
        </>
    );
}
