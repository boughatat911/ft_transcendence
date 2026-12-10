import type { Metadata } from 'next';
import { costSection } from '@/data/accountingSections';
import SectionPageHeader from '@/components/accounting/SectionPageHeader';
import CostAccountingLoader from '@/components/accounting/cost/CostAccountingLoader';
import OpeningBalanceGate from '@/components/accounting/OpeningBalanceGate';

export const metadata: Metadata = {
    title: 'Cost accounting   SellerFlow',
    description: costSection.description
};

export const dynamic = 'force-dynamic';

export default function CostAccountingPage() {
    return (
        <>
            <SectionPageHeader section={costSection} />
            <OpeningBalanceGate isHomePage={false}>
                <CostAccountingLoader />
            </OpeningBalanceGate>
        </>
    );
}
