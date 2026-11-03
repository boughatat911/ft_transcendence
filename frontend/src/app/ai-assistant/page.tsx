import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'AI Assistant — SellerFlow',
  description: 'Your intelligent business assistant powered by AI.',
};

export default function AIAssistantPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>AI Assistant</h1>
          <p>Your intelligent business assistant powered by AI.</p>
        </div>
      </div>
      <ComingSoon
        title="AI Assistant Coming Soon"
        description="An intelligent assistant to help you make smarter business decisions with AI-powered insights."
      />
    </>
  );
}
