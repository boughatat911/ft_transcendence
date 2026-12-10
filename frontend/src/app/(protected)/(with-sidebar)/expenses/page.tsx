import type { Metadata } from 'next';
import ExpenseManager from '@/components/expenses/ExpenseManager';

export const metadata: Metadata = {
    title: 'Expenses   SellerFlow',
    description: 'Record and categorize everything your business spends.'
};

export const dynamic = 'force-dynamic';

export default function ExpensesPage() {
    return (
        <>
            <div className="page-header">
                <div className="page-header-left">
                    <h1>Expenses</h1>
                    <p>Record and categorize everything your business spends.</p>
                </div>
            </div>
            <ExpenseManager />
        </>
    );
}
