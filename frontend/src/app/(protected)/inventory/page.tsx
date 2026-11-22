import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Inventory — SellerFlow',
  description: 'Manage your product inventory and stock levels.',
};

export default function InventoryPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Inventory</h1>
          <p>Manage your product inventory and stock levels.</p>
        </div>
      </div>
      <ComingSoon
        title="Inventory Coming Soon"
        description="Real-time stock tracking, low-stock alerts, and inventory management tools are being developed."
      />
    </>
  );
}
