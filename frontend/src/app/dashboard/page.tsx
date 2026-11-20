"use client";

import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';
import { useContext, useEffect } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';


// export const metadata: Metadata = {
//   title: 'Dashboard — SellerFlow',
//   description: 'Overview of your business performance and key metrics.',
// };



export default function DashboardPage() {
  
  const { isLoggedIn, isAuthLoaded } = useContext(AuthContext);
  const router = useRouter()


  useEffect(() => {
    if (!isAuthLoaded){
      return ;
    }
    if (!isLoggedIn){
      router.push("/signin");
    }

  }, [isLoggedIn, isAuthLoaded])

  if (!isAuthLoaded) {
    return null
  }

  if (!isLoggedIn) {
    return null
  }
  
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
