import { BookOpen, Wallet, Sparkles, MessageSquare } from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import GuideCard from "@/components/help/GuideCard";

const iconClass = "h-[18px] w-[18px]";

const guides = [
  {
    title: "Getting started guide",
    text: "Set up your business, add products, and record your first sale.",
    tone: "indigo" as const,
    icon: <BookOpen className={iconClass} />,
  },
  {
    title: "Caisse handbook",
    text: "How sessions, refunds, and cash differences work day to day.",
    tone: "emerald" as const,
    icon: <Wallet className={iconClass} />,
  },
  {
    title: "Using the AI assistant",
    text: "What it can answer, and where its numbers come from.",
    tone: "violet" as const,
    icon: <Sparkles className={iconClass} />,
  },
];

export default function HelpPage() {
  return (
    <div>
      <PageHead
        title="Help & Support"
        subtitle="Guides, answers, and a direct line to our team."
      >
        <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700">
          Contact support
        </button>
      </PageHead>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {guides.map((g) => (
          <GuideCard key={g.title} {...g} />
        ))}
      </div>

      <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
        <div className="px-5 py-11 text-center">
          <div className="mx-auto mb-3.5 flex h-[46px] w-[46px] items-center justify-center rounded-[13px] bg-slate-100">
            <MessageSquare className="h-[22px] w-[22px] text-slate-400" strokeWidth={1.8} />
          </div>
          <h4 className="mb-1 text-[14.5px] font-semibold">No open support tickets</h4>
          <p className="mb-4 text-[13px] text-slate-500">
            When you contact support, your conversations will appear here.
          </p>
          <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-card hover:bg-slate-100">
            Contact support
          </button>
        </div>
      </div>
    </div>
  );
}