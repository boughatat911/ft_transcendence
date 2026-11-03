import type { Metadata } from 'next';
import ComingSoon from '@/components/ComingSoon';

export const metadata: Metadata = {
  title: 'Settings — SellerFlow',
  description: 'Configure your workspace and application settings.',
};

export default function SettingsPage() {
  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Settings</h1>
          <p>Configure your workspace and application settings.</p>
        </div>
      </div>
      <ComingSoon
        title="Settings Coming Soon"
        description="Workspace configuration, user preferences, integrations, and more are being built."
      />
    </>
  );
}
