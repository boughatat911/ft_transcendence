import type { Metadata } from "next";
import { cookies } from "next/headers";
import LegalPage from "@/components/legal/LegalPage";
import { termsOfService } from "@/data/legal/terms";
import { isLocale, LOCALE_COOKIE, type Locale } from "@/i18n/locale";

async function currentLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : "en";
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await currentLocale();
  const doc = termsOfService[locale];
  return {
    title: `${doc.title}  SellerFlow`,
    description: doc.description,
  };
}

export default async function TermsPage() {
  return <LegalPage docs={termsOfService} related={{ labelKey: "nav.privacy", href: "/privacy" }} />;
}
