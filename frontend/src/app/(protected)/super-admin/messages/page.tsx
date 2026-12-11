
"use client";

import { useEffect, useState } from "react";
import {
    Mail,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    X,
    Eye,
} from "lucide-react";
import { useApiCall } from "@/lib/APICall";
import { useTranslation } from "@/i18n/TranslationContext";

type ContactMessage = {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: "new" | "in_progress" | "resolved";
    created_at: string;
};

type MessagesResponse = {
    data: ContactMessage[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
};

const statusStyles = {
    new: "bg-[var(--info-muted)] text-[var(--info)]",
    in_progress: "bg-[var(--warning-muted)] text-[var(--warning-foreground)]",
    resolved: "bg-[var(--success-muted)] text-[var(--success)]",
};

export default function MessagesPage() {
    const apiCall = useApiCall();
    const { t, locale } = useTranslation();
    const intlLocale = locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : 'en-US';
    const statusLabel = (s: ContactMessage['status']) => s === 'new' ? t('super.statusNew') : s === 'in_progress' ? t('super.inProgress') : t('super.statusResolved');

    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [selectedMessage, setSelectedMessage] =
        useState<ContactMessage | null>(null);

    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchMessages() {
            setLoading(true);
            setError("");

            try {
                const params = new URLSearchParams({
                    page: String(page),
                    limit: "10",
                });

                if (status) params.set("status", status);

                const response = await apiCall(
                    `/api/contact/messages?${params.toString()}`,
                    {
                        method: "GET",
                        credentials: "include",
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || t("super.failedLoadMessages")
                    );
                }

                if (!cancelled) {
                    const data = result as MessagesResponse;

                    setMessages(data.data);
                    setTotal(data.pagination.total);
                    setTotalPages(data.pagination.totalPages || 1);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : t("super.somethingWentWrong")
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        fetchMessages();

        return () => {
            cancelled = true;
        };
    }, [apiCall, page, status, t]);

    function handleStatusChange(value: string) {
        setStatus(value);
        setPage(1);
    }

    return (
        <div className="space-y-6 text-[var(--foreground)]">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">
                        {t("super.contactMessages")}
                    </h1>
                    <p className="text-sm text-[var(--muted-foreground)] mt-1">
                        {t('super.messagesSubtitle')}
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-[var(--card)] border border-[var(--border)] px-4 py-3">
                    <Mail size={18} className="text-[var(--primary)]" />
                    <span className="text-sm font-medium">
                        {t('super.messagesCount', { count: total })}
                    </span>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <select
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="w-full sm:w-52 rounded-xl border border-[var(--input)] bg-[var(--card)] text-[var(--foreground)] px-4 py-3 text-sm outline-none focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20"
                >
                    <option value="">{t('super.allMessagesFilter')}</option>
                    <option value="new">{t('super.statusNew')}</option>
                    <option value="in_progress">{t('super.inProgress')}</option>
                    <option value="resolved">{t('super.statusResolved')}</option>
                </select>

                <button
                    onClick={() => {
                        setPage(1);
                        setStatus("");
                    }}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm hover:bg-[var(--accent)] transition"
                >
                    <RefreshCw size={15} />
                    {t('super.resetFilters')}
                </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
                {loading ? (
                    <div className="flex justify-center items-center py-16 text-[var(--muted-foreground)]">
                        <RefreshCw size={20} className="animate-spin mr-2" />
                        {t("super.loadingMessages")}
                    </div>
                ) : error ? (
                    <div className="py-12 px-6 text-center text-[var(--destructive)]">
                        {error}
                    </div>
                ) : messages.length === 0 ? (
                    <div className="py-16 text-center">
                        <Mail
                            size={32}
                            className="mx-auto text-[var(--muted-foreground)] mb-3"
                        />
                        <p className="font-medium">{t("super.noMessages")}</p>
                        <p className="text-sm text-[var(--muted-foreground)] mt-1">
                            {t("super.messagesAppearHere")}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[var(--muted)] border-b border-[var(--border)]">
                                <tr className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                                    <th className="px-6 py-4 font-semibold">{t('super.senderColumn')}</th>
                                    <th className="px-6 py-4 font-semibold">{t('super.subjectColumn')}</th>
                                    <th className="px-6 py-4 font-semibold">{t("common.date")}</th>
                                    <th className="px-6 py-4 font-semibold">{t("common.status")}</th>
                                    <th className="px-6 py-4 text-right font-semibold">
                                        {t('super.actionColumn')}
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--border)]">
                                {messages.map((message) => (
                                    <tr
                                        key={message.id}
                                        className="hover:bg-[var(--accent)]/50 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-semibold">
                                                {message.name}
                                            </p>
                                            <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                                {message.email}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium">
                                                {message.subject}
                                            </p>
                                            <p className="text-xs text-[var(--muted-foreground)] mt-1 max-w-xs truncate">
                                                {message.message}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)] whitespace-nowrap">
                                            {new Date(message.created_at).toLocaleDateString(intlLocale)}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[message.status]}`}
                                            >
                                                {statusLabel(message.status)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => setSelectedMessage(message)}
                                                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--primary)] hover:bg-[var(--primary)]/10 transition"
                                            >
                                                <Eye size={16} />
                                                {t('super.viewAction')}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && !error && messages.length > 0 && (
                    <div className="flex items-center justify-between border-t border-[var(--border)] px-6 py-4">
                        <p className="text-xs text-[var(--muted-foreground)]">
                            {t('super.pageOf', { page, total: totalPages })}
                        </p>

                        <div className="flex gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                                className="rounded-lg border border-[var(--border)] p-2 hover:bg-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed transition"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                className="rounded-lg border border-[var(--border)] p-2 hover:bg-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed transition"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Message details modal */}
            {selectedMessage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <div className="w-full max-w-xl rounded-2xl bg-[var(--card)] text-[var(--card-foreground)] shadow-xl">
                        <div className="flex items-center justify-between border-b border-[var(--border)] p-6">
                            <div>
                                <h2 className="text-lg font-bold">
                                    {t('super.messageDetailsTitle')}
                                </h2>
                                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                    {t('super.messageNumber', { id: selectedMessage.id })}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedMessage(null)}
                                className="rounded-lg p-2 hover:bg-[var(--accent)] transition"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-5 p-6">
                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">{t('super.fromLabel')}</p>
                                <p className="font-semibold mt-1">
                                    {selectedMessage.name}
                                </p>
                                <p className="text-sm text-[var(--primary)]">
                                    {selectedMessage.email}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">{t('super.subjectColumn')}</p>
                                <p className="font-semibold mt-1">
                                    {selectedMessage.subject}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">{t('super.messageLabel')}</p>
                                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[var(--foreground)] break-all">
                                    {selectedMessage.message}
                                </p>
                            </div>

                            <div className="border-t border-[var(--border)] pt-4 text-xs text-[var(--muted-foreground)]">
                                {t('super.receivedOn', {
                                    date: new Date(selectedMessage.created_at).toLocaleString(intlLocale),
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
