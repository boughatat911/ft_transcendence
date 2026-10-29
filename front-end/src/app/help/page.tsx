"use client";

import { useState } from "react";
import { Send } from "lucide-react";

import PageHead from "@/components/ui/PageHead";
import Guides from "@/components/help/Guides";
import FAQSection from "@/components/help/FAQSection";
import SupportDialog from "@/components/help/SupportDialog";

export default function HelpPage() {
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHead title="Help & Support" subtitle="Guides, answers, and a direct line to our team.">
        <button type="button" onClick={() => setIsSupportOpen(true)} className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white hover:bg-indigo-700">
          <Send className="h-3.5 w-3.5" />
          Contact support
        </button>
      </PageHead>

      <div>
        <h2 className="mb-3 text-[15px] font-semibold text-slate-800">
          Knowledge Base & Guides
        </h2>
        <Guides />
      </div>

      <FAQSection />

      <div className="rounded-[14px] border border-slate-200 bg-white px-5 py-10 text-center shadow-card">
        <h4 className="mb-1 text-[14.5px] font-semibold text-slate-900">
          No open support tickets
        </h4>
        <p className="mx-auto mb-4 max-w-sm text-[13px] text-slate-500">
          When you contact support, your ticket status will appear here.
        </p>
        <button type="button" onClick={() => setIsSupportOpen(true)} className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50">
          Contact support
        </button>
      </div>

      <SupportDialog open={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </div>
  );
}
