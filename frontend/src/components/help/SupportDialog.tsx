"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { createTicket } from "@/lib/api/help";
import { useTranslation } from "@/i18n/TranslationContext";

export type Ticket = {
  id: string;
  subject: string;
  priority: "normal" | "high";
  message: string;
  date: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onAddTicket: (ticket: Ticket) => void;
};

export default function SupportDialog({ open, onClose, onAddTicket }: Props) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<"normal" | "high">("normal");
  const [errors, setErrors] = useState<Partial<Record<"subject" | "message", string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const { t, locale } = useTranslation();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const next: Partial<Record<"subject" | "message", string>> = {};

    if (subject.trim().length < 3)
      next.subject = t("misc.subjectMinThree");
    else if (subject.trim().length > 50)
      next.subject = t("misc.subjectMaxFifty");

    if (message.trim().length < 10)
      next.message = t("misc.messageMinTen");
    else if (message.trim().length > 1000)
      next.message = t("misc.messageMaxThousand");
    setErrors(next);
    setApiError("");

    if (Object.keys(next).length > 0)
      return;

    try {
      setLoading(true);

      const savedTicket = await createTicket({
        subject: subject.trim(),
        message: message.trim(),
        priority,
      });

      const dateFormat = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : locale === "es" ? "es-ES" : "en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Africa/Casablanca",
      }).format(new Date(savedTicket.created_at));

      const newTicket: Ticket = {
        id: `#TK-${savedTicket.id}`,
        subject: savedTicket.subject,
        priority: savedTicket.priority,
        message: savedTicket.message,
        date: dateFormat,
      };

      onAddTicket(newTicket);
      setSubmitted(true);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : t("misc.couldNotSubmitTicket"));
    } finally {
      setLoading(false);
    }
  };

  const close = () => {
    setSubmitted(false);
    setSubject("");
    setMessage("");
    setPriority("normal");
    setErrors({});
    setApiError("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("misc.contactSupportTeam")}</DialogTitle>
          <DialogDescription>
            {t("misc.contactSupportTeamSub")}
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="py-6 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h4 className="text-[15px] font-semibold text-slate-900">
              {t("misc.ticketCreated")}
            </h4>
            <p className="text-[13px] text-slate-500 max-w-xs mx-auto">
              {t("misc.ticketCreatedSub")}
            </p>
            <DialogFooter>
              <button
                type="button"
                onClick={close}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-indigo-700"
              >
                {t("misc.done")}
              </button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3.5 pt-1">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("misc.subject")}
              </label>
              <input
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (errors.subject)
                    setErrors((p) => ({ ...p, subject: undefined }));
                }}
                placeholder={t("misc.subjectPlaceholder")}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px] outline-none"
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-red-600">{errors.subject}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("misc.priority")}
              </label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as "normal" | "high")
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px]"
              >
                <option value="normal">{t("misc.normalPriority")}</option>
                <option value="high">{t("misc.highPriority")}</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {t("misc.message")}
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message)
                    setErrors((p) => ({ ...p, message: undefined }));
                }}
                placeholder={t("misc.messagePlaceholder")}
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-[13px] outline-none"
              />
              {errors.message && (
                <p className="mt-1 text-xs text-red-600">{errors.message}</p>
              )}
            </div>

            {apiError && (
              <p className="text-xs text-red-600">{apiError}</p>
            )}

            <DialogFooter>
              <button
                type="button"
                onClick={close}
                disabled={loading}
                className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-[13px] font-semibold text-slate-700"
              >
                {t("common.cancel")}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-[13px] font-semibold text-white disabled:opacity-50"
              >
                {loading ? t("misc.submitting") : t("misc.submitTicket")}
              </button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
