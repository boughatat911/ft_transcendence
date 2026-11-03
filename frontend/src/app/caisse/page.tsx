import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Caisse — SellerFlow',
  description: 'Point of sale and cash register management.',
};

export default function CaissePage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Caisse</h1>
          <p>Point of sale and cash register management.</p>
        </div>
      </div>
      <ComingSoon
        title="Caisse Coming Soon"
        description="A full-featured point of sale system with cash register management is being built."
      />
    </>
  );
}
