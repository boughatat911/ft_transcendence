"use client";

import { useState } from "react";
import { BookOpen, Wallet, Sparkles, Send } from "lucide-react";

import PageHead from "@/components/ui/PageHead";
import GuideCard, { type Tone } from "@/components/help/GuideCard";
import FAQSection from "@/components/help/FAQSection";
import SupportDialog from "@/components/help/SupportDialog";

const iconClass = "h-[18px] w-[18px]";

type GuideItem = { id: string; title: string; text: string; tone: Tone; icon: React.ReactNode; content: string[] };

const guides: GuideItem[] = [
  { id: "getting-started", title: "Getting started guide", text: "Set up your business, add products, and record your first sale.", tone: "indigo", icon: <BookOpen className={iconClass} />, content: ["1. Go to Settings > Business Profile.", "2. Navigate to Products/Stock.", "3. Open the Caisse POS.", "4. Review sales on dashboard."] },
  { id: "caisse-handbook", title: "Caisse handbook", text: "How sessions, refunds, and cash differences work day to day.", tone: "emerald", icon: <Wallet className={iconClass} />, content: ["Open session with starting cash.", "Process cash/card/transfer sales.", "Issue refunds by order number.", "Close session end-of-day."] },
  { id: "ai-assistant", title: "Using the AI assistant", text: "What it can answer, and where its numbers come from.", tone: "violet", icon: <Sparkles className={iconClass} />, content: ["Ask natural language questions.", "Compare profit margins.", "Receive low-stock alerts.", "Calculations verified against logs."] },
];

export default function HelpPage() {
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHead title="Help & Support" subtitle="Guides, answers, and a direct line to our team.">
        <button type="button" onClick={() => setIsSupportOpen(true)} className="cursor-pointer inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white hover:bg-indigo-700">
          <Send className="h-3.5 w-3.5" /> Contact support
        </button>
      </PageHead>

      <div>
        <h2 className="mb-3 text-[15px] font-semibold text-slate-800">Knowledge Base & Guides</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {guides.map((g) => (
            <GuideCard key={g.id} title={g.title} text={g.text} tone={g.tone} icon={g.icon} onOpen={() => {}} />
          ))}
        </div>
      </div>

      <FAQSection />

      <div className="rounded-[14px] border border-slate-200 bg-white shadow-card px-5 py-10 text-center">
        <h4 className="mb-1 text-[14.5px] font-semibold text-slate-900">No open support tickets</h4>
        <p className="mb-4 text-[13px] text-slate-500 max-w-sm mx-auto">When you contact support, your ticket status will appear here.</p>
        <button type="button" onClick={() => setIsSupportOpen(true)} className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50">
          Contact support
        </button>
      </div>

      {/* Guide detail dialog */}
      <SupportDialog open={isSupportOpen} onClose={() => setIsSupportOpen(false)} />
    </div>
  );
}
