"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

import { useTranslation } from "@/i18n/TranslationContext";

export default function FAQSection() {
  const { t } = useTranslation();
  const faqs = [
    { question: t("misc.faq1Q"), answer: t("misc.faq1A") },
    { question: t("misc.faq2Q"), answer: t("misc.faq2A") },
    { question: t("misc.faq3Q"), answer: t("misc.faq3A") },
    { question: t("misc.faq4Q"), answer: t("misc.faq4A") },
  ];
  const [expanded, setExpanded] = useState<number | null>(null);
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
        <div>
          <h3 className="text-[14.5px] font-semibold text-slate-900">{t("misc.faqTitle")}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{t("misc.faqSubtitle")}</p>
        </div>
        <HelpCircle className="h-5 w-5 text-slate-400" />
      </div>
      <div className="divide-y divide-slate-100">
        {faqs.map((faq, i) => {
          const isExpanded = expanded === i;
          return (
            <div key={faq.question} className="px-5 py-3.5">
              <button type="button" onClick={() => setExpanded(isExpanded ? null : i)} className="flex w-full items-center justify-between text-left text-[13.5px] font-medium text-slate-800 hover:text-indigo-600 cursor-pointer">
                <span>{faq.question}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isExpanded ? "rotate-180 text-indigo-600" : ""}`} />
              </button>
              {isExpanded && <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{faq.answer}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
