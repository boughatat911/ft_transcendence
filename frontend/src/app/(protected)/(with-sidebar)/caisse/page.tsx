import type { Metadata } from 'next';
import CaisseClient from '@/components/caisse/CaisseClient';

export const metadata: Metadata = {
    title: 'Caisse – SellerFlow',
    description: 'Point of sale and cash register management.'
};

export default function CaissePage() {
    return <CaisseClient />;
}
