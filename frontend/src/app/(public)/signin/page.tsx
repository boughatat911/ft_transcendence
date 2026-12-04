"use client";

import BrandingSection from "@/components/auth/BrandingSection";
import LoginSection from "@/components/auth/LoginSection";
import SingupBranding from "@/components/auth/Signup/SingupBranding";


export default function SingInPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <LoginSection />
      {/* <BrandingSection /> */}
      <SingupBranding />
    </main>
  );
}
