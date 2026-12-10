import type { Metadata } from 'next'; // package
import { statementsSection } from '@/data/accountingSections'; // local file
import SectionPageHeader from '@/components/accounting/SectionPageHeader'; // local file
import OpeningBalanceGate from '@/components/accounting/OpeningBalanceGate'; // local file
import StatementsLoader from '@/components/accounting/statements/StatementsLoader'; // local file

export const metadata: Metadata = {
    title: 'Annual statements   SellerFlow',
    description: statementsSection.description
};

export const dynamic = 'force-dynamic';

export default function StatementsPage() {
    return (
        <>
            <SectionPageHeader section={statementsSection} />
            <OpeningBalanceGate isHomePage={false}>
                <StatementsLoader />
            </OpeningBalanceGate>
        </>
    );
}
