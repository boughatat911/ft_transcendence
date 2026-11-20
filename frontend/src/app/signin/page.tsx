"use client";

import BrandingSection from "@/components/auth/BrandingSection";
import LoginSection from "@/components/auth/LoginSection";
import { AuthContext } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useContext, useEffect, useState } from "react";


export default function SingInPage() {
  const { isLoggedIn, isAuthLoaded } = useContext(AuthContext)
  const router = useRouter()

  useEffect(() => {
    if (isAuthLoaded && isLoggedIn) {
      router.replace("/dashboard");
    }
  }, [isAuthLoaded, isLoggedIn, router]);

  if (!isAuthLoaded) {
    return null;
  }

  if (isLoggedIn) {
    return null;
  }

  return (
    <main className="auth-page">
      <LoginSection />
      <BrandingSection />
    </main>
  );
}
