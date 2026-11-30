import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Help & Support — SellerFlow',
  description: 'Get help and find answers to your questions.',
};

export default function HelpSupportPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Help & Support</h1>
          <p>Get help and find answers to your questions.</p>
        </div>
      </div>
      <ComingSoon
        title="Help & Support Coming Soon"
        description="Knowledge base, tutorials, and direct support channels are being prepared."
      />
    </>
  );
}
