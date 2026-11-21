import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Sales & Orders — SellerFlow',
  description: 'Track and manage all your sales and customer orders.',
};

export default function SalesOrdersPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Sales & Orders</h1>
          <p>Track and manage all your sales and customer orders.</p>
        </div>
      </div>
      <ComingSoon
        title="Sales & Orders Coming Soon"
        description="Complete sales tracking, order management, and customer order history are in development."
      />
    </>
  );
}
