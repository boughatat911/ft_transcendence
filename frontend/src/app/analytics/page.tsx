import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Analytics — SellerFlow',
  description: 'Deep dive into your business analytics and trends.',
};

export default function AnalyticsPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Analytics</h1>
          <p>Deep dive into your business analytics and trends.</p>
        </div>
      </div>
      <ComingSoon
        title="Analytics Coming Soon"
        description="Advanced analytics with interactive charts, trend analysis, and custom reports are on the way."
      />
    </>
  );
}
