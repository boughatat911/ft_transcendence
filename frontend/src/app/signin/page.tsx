

import BrandingSection from "@/components/auth/BrandingSection";
import LoginSection from "@/components/auth/LoginSection";


export default function SingInpage() {
  return (
    <main className="auth-page">
      <LoginSection />
      <BrandingSection />
    </main>
  );
}