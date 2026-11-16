"use client";

import { useState } from "react";
import { Send, Clock, AlertCircle } from "lucide-react";

import PageHead from "@/components/ui/PageHead";
import Guides from "@/components/help/Guides";
import FAQSection from "@/components/help/FAQSection";
import SupportDialog, { type Ticket } from "@/components/help/SupportDialog";

export default function HelpPage() {
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);

  const handleAddTicket = (newTicket: Ticket) => {
    setTickets((prev) => [newTicket, ...prev]);
  };

  return (
    <div className="space-y-6">
      <PageHead
        title="Help & Support"
        subtitle="Guides, answers, and a direct line to our team."
      >
        <button
          type="button"
          onClick={() => setIsSupportOpen(true)}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white hover:bg-indigo-700"
        >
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

      {tickets.length === 0 ? (
        <div className="rounded-[14px] border border-slate-200 bg-white px-5 py-10 text-center shadow-card">
          <h4 className="mb-1 text-[14.5px] font-semibold text-slate-900">
            No open support tickets
          </h4>
          <p className="mx-auto mb-4 max-w-sm text-[13px] text-slate-500">
            When you contact support, your ticket status will appear here.
          </p>
          <button
            type="button"
            onClick={() => setIsSupportOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Contact support
          </button>
        </div>
      ) : (
        <div className="rounded-[14px] border border-slate-200 bg-white shadow-card overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
            <h3 className="text-[14.5px] font-semibold text-slate-900">
              Active Support Tickets
            </h3>
            <button
              type="button"
              onClick={() => setIsSupportOpen(true)}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              + New ticket
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {tickets.map((t) => (
              <div
                key={t.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[13.5px] text-indigo-600">
                      {t.id}
                    </span>
                    <span className="font-medium text-[13.5px] text-slate-900">
                      {t.subject}
                    </span>
                    {t.priority === "high" && (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-semibold text-red-600">
                        Urgent
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">
                    {t.message}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {t.date}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                    <AlertCircle className="h-3 w-3" /> {t.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <SupportDialog
        open={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
        onAddTicket={handleAddTicket}
      />
    </div>
  );
}
