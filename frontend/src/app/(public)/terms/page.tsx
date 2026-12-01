import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { termsOfService } from "@/data/legal/terms";

export const metadata: Metadata = {
  title: "Terms of Service — SellerFlow",
  description: termsOfService.description,
};

export default function TermsPage() {
  return <LegalPage doc={termsOfService} related={{ label: "Privacy Policy", href: "/privacy" }} />;
}
