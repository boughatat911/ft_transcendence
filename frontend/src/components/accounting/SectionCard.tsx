"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "@/i18n/TranslationContext";
import type { AccountingSection } from "@/types/accounting";

type SectionCardProps = {
  section: AccountingSection;
};

export default function SectionCard({ section }: SectionCardProps) {
  const { t } = useTranslation();
  return (
    <Link
      href={section.href}
      className="group flex flex-col overflow-hidden rounded-[14px] border border-slate-200 bg-white
        shadow-card transition-colors hover:border-indigo-300"
    >
      <Image
        src={section.image}
        alt={t(section.imageAlt)}
        width={640}
        height={320}
        unoptimized
        className="h-auto w-full border-b border-slate-100"
      />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-[15px] font-semibold text-slate-900">{t(section.title)}</h3>
        <p className="text-[13px] text-slate-600">{t(section.description)}</p>
        <span className="mt-auto pt-2 text-[13px] font-medium text-indigo-600 group-hover:underline">
          {t("acct.open")} →
        </span>
      </div>
    </Link>
  );
}
