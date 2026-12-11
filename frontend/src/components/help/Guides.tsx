"use client";

import { useState } from "react";
import { BookOpen, Wallet, Sparkles } from "lucide-react";

import GuideCard, { type Tone } from "@/components/help/GuideCard";
import { useTranslation } from "@/i18n/TranslationContext";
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



export default function Guides() {
  const { t } = useTranslation();
  const guides: GuideItem[] = [
    {
      id: "getting-started",
      title: t("misc.guideGettingStartedTitle"),
      text: t("misc.guideGettingStartedText"),
      tone: "indigo",
      icon: <BookOpen className={iconClass} />,
      content: [t("misc.guideGsStep1"), t("misc.guideGsStep2"), t("misc.guideGsStep3"), t("misc.guideGsStep4")],
    },
    {
      id: "caisse-handbook",
      title: t("misc.guideCaisseTitle"),
      text: t("misc.guideCaisseText"),
      tone: "emerald",
      icon: <Wallet className={iconClass} />,
      content: [t("misc.guideCaisseStep1"), t("misc.guideCaisseStep2"), t("misc.guideCaisseStep3"), t("misc.guideCaisseStep4")],
    },
    {
      id: "ai-assistant",
      title: t("misc.guideAiTitle"),
      text: t("misc.guideAiText"),
      tone: "violet",
      icon: <Sparkles className={iconClass} />,
      content: [t("misc.guideAiStep1"), t("misc.guideAiStep2"), t("misc.guideAiStep3"), t("misc.guideAiStep4")],
    },
  ];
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
                  {t("misc.done")}
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}