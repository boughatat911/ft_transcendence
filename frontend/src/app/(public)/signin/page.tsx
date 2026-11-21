"use client";

import BrandingSection from "@/components/auth/BrandingSection";
import LoginSection from "@/components/auth/LoginSection";


export default function SingInPage() {
  return (
    <main className="auth-page">
      <LoginSection />
      <BrandingSection />
    </main>
  );
}
