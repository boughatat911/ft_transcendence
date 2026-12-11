"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "@/i18n/TranslationContext";
import type { AccountingSection } from "@/types/accounting";

type SectionPageHeaderProps = {
  section: AccountingSection;
};

export default function SectionPageHeader({ section }: SectionPageHeaderProps) {
  const { t } = useTranslation();
  return (
    <div className="mb-6 space-y-3">
      <Link href="/accounting" className="text-[13px] font-medium text-indigo-600 hover:underline">
        ← {t("accounting.title")}
      </Link>
      <div className="flex items-center gap-4">
        <Image
          src={section.image}
          alt={t(section.imageAlt)}
          width={640}
          height={320}
          unoptimized
          className="h-14 w-28 rounded-lg border border-slate-200 object-cover"
        />
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900">{t(section.title)}</h1>
          <p className="text-[13.5px] text-slate-500">{t(section.description)}</p>
        </div>
      </div>
    </div>
  );
}
