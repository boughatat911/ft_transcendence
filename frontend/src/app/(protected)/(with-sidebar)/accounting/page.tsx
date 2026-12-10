import type { Metadata } from 'next';
import { accountingSections } from '@/data/accountingSections';
import SectionCard from '@/components/accounting/SectionCard';
import OpeningBalanceGate from '@/components/accounting/OpeningBalanceGate';

export const metadata: Metadata = {
    title: 'Accounting   SellerFlow',
    description: 'Your accounting, organized in simple sections.'
};

export default function AccountingPage() {
    return (
        <>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>Accounting</h1>
                </div>
            </div>

            <OpeningBalanceGate isHomePage={true}>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {accountingSections.map((section) => (
                        <SectionCard key={section.id} section={section} />
                    ))}
                </div>
            </OpeningBalanceGate>
        </>
    );
}
