"use client";

import { useState } from "react";
import { BookOpen, Wallet, Sparkles } from "lucide-react";

import GuideCard, { type Tone } from "@/components/help/GuideCard";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

const iconClass = "h-[18px] w-[18px]";

type GuideItem = {
  id: string;
  title: string;
  text: string;
  tone: Tone;
  icon: React.ReactNode;
  content: string[];
};

const guides: GuideItem[] = [
  {
    id: "getting-started",
    title: "Getting started guide",
    text: "Set up your business, add products, and record your first sale.",
    tone: "indigo",
    icon: <BookOpen className={iconClass} />,
    content: [
      "Go to Settings > Business Profile.",
      "Navigate to Products/Stock.",
      "Open the Caisse POS.",
      "Review sales on dashboard.",
    ],
  },
  {
    id: "caisse-handbook",
    title: "Caisse handbook",
    text: "How sessions, refunds, and cash differences work day to day.",
    tone: "emerald",
    icon: <Wallet className={iconClass} />,
    content: [
      "Open session with starting cash.",
      "Process cash/card/transfer sales.",
      "Issue refunds by order number.",
      "Close session end-of-day.",
    ],
  },
  {
    id: "ai-assistant",
    title: "Using the AI assistant",
    text: "What it can answer, and where its numbers come from, Ask and Compare.",
    tone: "violet",
    icon: <Sparkles className={iconClass} />,
    content: [
      "Ask natural language questions.",
      "Compare profit margins.",
      "Receive low-stock alerts.",
      "Calculations verified against logs.",
    ],
  },
];

export default function Guides() {
  const [selectedGuide, setSelectedGuide] = useState<GuideItem | null>(null);
  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {guides.map((guide) => (
          <GuideCard key={guide.id} title={guide.title} text={guide.text} tone={guide.tone} icon={guide.icon} onOpen={() => setSelectedGuide(guide)}/>
        ))}
      </div>
      <Dialog open={selectedGuide !== null} onOpenChange={(open) => {
          if (!open)
            setSelectedGuide(null);
        }}
      >
        <DialogContent className="max-w-md">
          {selectedGuide && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedGuide.title}</DialogTitle>
                <DialogDescription>{selectedGuide.text}</DialogDescription>
              </DialogHeader>

              <ol className="list-decimal space-y-3 pl-5 text-sm text-slate-600">
                {selectedGuide.content.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>

              <DialogFooter>
                <button type="button" onClick={() => setSelectedGuide(null)} className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                  Done
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}