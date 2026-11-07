import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Expenses — SellerFlow',
  description: 'Record and categorize everything your business spends.',
};

export default function ExpensesPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Expenses</h1>
          <p>Record and categorize everything your business spends.</p>
        </div>
      </div>
      <ComingSoon
        title="Expenses Coming Soon"
        description="Expense tracking, categorization, and financial reporting tools are being developed."
      />
    </>
  );
}
