"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  { question: "How do I process a refund in SellerFlow?", answer: "Go to Sales & Orders, search the transaction, open details, and select 'Refund order'." },
  { question: "Can multiple employees use the POS simultaneously?", answer: "Yes. Each employee logs in with personal credentials; transactions track employee." },
  { question: "How often is sales analytics data updated?", answer: "Sales, revenue, and stock update in real-time as transactions finalize." },
  { question: "How do I export sales data for my accountant?", answer: "On Sales & Orders select date range and click Export to download CSV." },
];

export default function FAQSection() {
  const [expanded, setExpanded] = useState<number | null>(null);
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
        <div>
          <h3 className="text-[14.5px] font-semibold text-slate-900">Frequently Asked Questions</h3>
          <p className="mt-0.5 text-xs text-slate-500">Quick answers to common questions about SellerFlow.</p>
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
