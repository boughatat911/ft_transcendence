import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Purchases — SellerFlow',
  description: 'Manage your supplier purchases and procurement.',
};

export default function PurchasesPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Purchases</h1>
          <p>Manage your supplier purchases and procurement.</p>
        </div>
      </div>
      <ComingSoon
        title="Purchases Coming Soon"
        description="Supplier management, purchase orders, and procurement tracking features are on their way."
      />
    </>
  );
}
