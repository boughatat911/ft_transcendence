"use client";

import { useState, useEffect } from "react";
import { Send, CheckCircle2 } from "lucide-react";

import PageHead from "@/components/ui/PageHead";
import Guides from "@/components/help/Guides";
import FAQSection from "@/components/help/FAQSection";
import SupportDialog, { type Ticket } from "@/components/help/SupportDialog";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import { getTickets, type SupportTicket } from "@/lib/api/help";
import { formatDateTime } from "@/utils/dateFormat";
import { useToast } from "@/components/ui/ToastProvider";

type ExtendedTicket = Ticket & {
  createdAt: Date;
};

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function mapTicket(ticket: SupportTicket): ExtendedTicket {
  const idVal = ticket.id;
  const idStr = typeof idVal === "number" ? String(idVal) : String(idVal);
  const formattedId = idStr.startsWith("#TK-") ? idStr : `#TK-${idStr}`;

  return {
    id: formattedId,
    subject: ticket.subject,
    priority: ticket.priority,
    message: ticket.message,
    date: formatDateTime(ticket.created_at),
    createdAt: new Date(ticket.created_at),
  };
}

export default function HelpPage() {
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [tickets, setTickets] = useState<ExtendedTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const data = await getTickets();
      if (Array.isArray(data))
        setTickets(data.map(mapTicket));
    } catch (err) {
      console.warn("Could not load tickets from backend:", err);
      toast("Failed to load support tickets", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleAddTicket = (newTicket: Ticket) => {
    const extended: ExtendedTicket = {
      ...newTicket,
      createdAt: new Date(),
    };
    setTickets((prev) => [extended, ...prev]);
    toast("Support ticket submitted successfully", "success");
  };

  const now = Date.now();
  const activeTickets = tickets.filter((t) => now - t.createdAt.getTime() <= ONE_DAY_MS);
  const consideredCount = tickets.length - activeTickets.length;

  return (
    <div className="space-y-6">
      <PageHead
        title="Help & Support"
        subtitle="Guides, answers, and a direct line to our team."
      >
        <button
          type="button"
          onClick={() => setIsSupportOpen(true)}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-indigo-700"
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

      {loading ? (
        <div className="flex min-h-[160px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-8 shadow-card">
          <BouncingDots className="w-16 text-indigo-600" />
          <p className="mt-4 text-xs font-medium text-slate-400">
            Loading support tickets...
          </p>
        </div>
      ) : activeTickets.length === 0 ? (
        <div className="rounded-[14px] border border-slate-200 bg-white px-5 py-10 text-center shadow-card">
          {consideredCount > 0 ? (
            <>
              <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-emerald-500" />
              <h4 className="mb-1 text-[14.5px] font-semibold text-slate-900">
                Your tickets were considered
              </h4>
              <p className="mx-auto mb-4 max-w-sm text-[13px] text-slate-500">
                Your ticket report we consider it and we read it. Thank You!
              </p>
            </>
          ) : (
            <>
              <h4 className="mb-1 text-[14.5px] font-semibold text-slate-900">
                No open support tickets
              </h4>
              <p className="mx-auto mb-4 max-w-sm text-[13px] text-slate-500">
                When you contact support, your ticket status will appear here.
              </p>
            </>
          )}
          <button
            type="button"
            onClick={() => setIsSupportOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Contact support
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[14px] border border-slate-200 bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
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
            {activeTickets.map((t) => (
              <div
                key={t.id}
                className="flex flex-col justify-between gap-3 p-4 hover:bg-slate-50/50 sm:flex-row sm:items-center sm:px-5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start gap-2">
                    <span className="shrink-0 text-[13.5px] font-semibold text-indigo-600">
                      {t.id}
                    </span>
                    <span className="min-w-0 break-words text-[13.5px] font-medium text-slate-900">
                      {t.subject}
                    </span>
                    {t.priority === "high" && (
                      <span className="shrink-0 rounded-full bg-red-50 px-2 py-0.5 text-[10.5px] font-semibold text-red-600">
                        Urgent
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap break-words text-xs text-slate-500">
                    {t.message}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    {t.date}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {consideredCount > 0 && (
            <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-500">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>
                {consideredCount} older ticket{consideredCount > 1 ? "s" : ""}{" "}
                considered and read. Thank you!
              </span>
            </div>
          )}
        </div>
      )}

      <SupportDialog
        open={isSupportOpen}
        onClose={() => setIsSupportOpen(false)}
        onAddTicket={handleAddTicket}
      />

      <footer className="flex items-center justify-center gap-4 border-t border-slate-200 pt-5 text-xs text-slate-400">
        <a href="/privacy" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
        <span>·</span>
        <a href="/terms" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
      </footer>
    </div>
  );
}
