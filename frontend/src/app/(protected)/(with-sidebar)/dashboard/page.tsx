"use client";

import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';
import { AuthContext } from '@/contexts/AuthContext';
import { useContext } from 'react';


// export const metadata: Metadata = {
//   title: 'Dashboard — SellerFlow',
//   description: 'Overview of your business performance and key metrics.',
// };

export default function DashboardPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Dashboard</h1>
          <p>Overview of your business performance and key metrics.</p>
        </div>
      </div>
      <ComingSoon
        title="Dashboard Coming Soon"
        description="Your comprehensive business overview with real-time metrics, charts, and insights is being crafted."
      />
    </>
  );
}
