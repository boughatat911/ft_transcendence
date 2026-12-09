"use client";

import { useEffect, useState } from "react";
import {
    Ticket,
    RefreshCw,
    X,
    Eye,
    AlertCircle,
    User,
    CalendarDays,
    CheckCircle2,
} from "lucide-react";
import { useApiCall } from "@/lib/APICall";

type SupportTicket = {
    id: number;
    user_id: number;
    subject: string;
    message: string;
    priority: "high" | "normal";
    status: "open" | "approved";
    created_at: string;
    user?: {
        id: number;
        FullName?: string;
        fullName?: string;
        email: string;
    };
};

type TicketsResponse = {
    total: number;
    tickets: SupportTicket[];
};

const priorityStyles = {
    high: "bg-[var(--destructive)]/10 text-[var(--destructive)] border border-[var(--destructive)]/20",
    normal: "bg-[var(--info-muted)] text-[var(--info-foreground)] border border-[var(--border)]",
};

export default function TicketsPage() {
    const apiCall = useApiCall();

    const [tickets, setTickets] = useState<SupportTicket[]>([]);
    const [selectedTicket, setSelectedTicket] =
        useState<SupportTicket | null>(null);

    const [priority, setPriority] = useState("");
    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [approving, setApproving] = useState(false);

    const fetchTickets = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await apiCall("/api/super-admin/tickets", {
                method: "GET",
                credentials: "include",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to load tickets.");
            }

            const data = result as TicketsResponse;
            setTickets(data.tickets || []);
            setTotal(data.total || 0);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
    }, []);

    const handleApprove = async (ticketId: number) => {
        try {
            setApproving(true);
            const response = await apiCall(
                `/api/super-admin/tickets/${ticketId}/approve`,
                { method: "PATCH", credentials: "include" }
            );

            if (!response.ok) {
                const result = await response.json();
                throw new Error(result.message || "Failed to approve ticket.");
            }

            setTickets((prev) =>
                prev.map((t) =>
                    t.id === ticketId ? { ...t, status: "approved" } : t
                )
            );
            setSelectedTicket((prev) =>
                prev && prev.id === ticketId
                    ? { ...prev, status: "approved" }
                    : prev
            );
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to approve ticket."
            );
        } finally {
            setApproving(false);
        }
    };

    const filteredTickets = tickets.filter((ticket) =>
        priority ? ticket.priority === priority : true
    );

    function getUserName(ticket: SupportTicket) {
        return (
            ticket.user?.FullName ||
            ticket.user?.fullName ||
            `User #${ticket.user_id}`
        );
    }

    return (
        <div className="space-y-6 text-[var(--foreground)]">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">
                        Support Tickets
                    </h1>
                    <p className="text-sm text-[var(--muted-foreground)] mt-1">
                        Review and manage support requests submitted by users.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-[var(--card)] border border-[var(--border)] px-4 py-3">
                    <Ticket size={18} className="text-[var(--primary)]" />
                    <span className="text-sm font-medium">
                        {total} tickets
                    </span>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full sm:w-52 rounded-xl border border-[var(--input)] bg-[var(--card)] text-[var(--foreground)] px-4 py-3 text-sm outline-none focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20"
                >
                    <option value="">All priorities</option>
                    <option value="high">High priority</option>
                    <option value="normal">Normal priority</option>
                </select>

                <button
                    onClick={() => setPriority("")}
                    className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm hover:bg-[var(--accent)] transition"
                >
                    <RefreshCw size={15} />
                    Reset filters
                </button>
            </div>

            {/* Tickets table */}
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
                {loading ? (
                    <div className="flex justify-center items-center py-16 text-[var(--muted-foreground)]">
                        <RefreshCw
                            size={20}
                            className="animate-spin mr-2"
                        />
                        Loading tickets...
                    </div>
                ) : error ? (
                    <div className="py-12 px-6 text-center text-[var(--destructive)]">
                        {error}
                    </div>
                ) : filteredTickets.length === 0 ? (
                    <div className="py-16 text-center">
                        <Ticket
                            size={32}
                            className="mx-auto text-[var(--muted-foreground)] mb-3"
                        />
                        <p className="font-medium">
                            No tickets found
                        </p>
                        <p className="text-sm text-[var(--muted-foreground)] mt-1">
                            Support requests submitted by users will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[var(--muted)] border-b border-[var(--border)]">
                                <tr className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">
                                    <th className="px-6 py-4 font-semibold">
                                        User
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Subject
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Date
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Priority
                                    </th>
                                    <th className="px-6 py-4 font-semibold">
                                        Status
                                    </th>
                                    <th className="px-6 py-4 text-right font-semibold">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--border)]">
                                {filteredTickets.map((ticket) => (
                                    <tr
                                        key={ticket.id}
                                        className={`hover:bg-[var(--accent)]/50 transition-colors ${ticket.priority === "high"
                                            ? "bg-[var(--destructive)]/[0.025]"
                                            : ""
                                            }`}
                                    >
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-semibold">
                                                {getUserName(ticket)}
                                            </p>
                                            <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                                {ticket.user?.email ||
                                                    `User ID: ${ticket.user_id}`}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium">
                                                {ticket.subject}
                                            </p>
                                            <p className="text-xs text-[var(--muted-foreground)] mt-1 max-w-xs truncate">
                                                {ticket.message}
                                            </p>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-[var(--muted-foreground)] whitespace-nowrap">
                                            {new Date(
                                                ticket.created_at
                                            ).toLocaleDateString()}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${priorityStyles[ticket.priority]}`}
                                            >
                                                {ticket.priority === "high" && (
                                                    <AlertCircle size={13} />
                                                )}
                                                {ticket.priority}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            {ticket.status === "approved" ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-muted,#dcfce7)] px-3 py-1 text-xs font-semibold text-[var(--success,#16a34a)]">
                                                    <CheckCircle2 size={13} />
                                                    Approved
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--warning-muted,#fef3c7)] px-3 py-1 text-xs font-semibold text-[var(--warning-foreground,#d97706)]">
                                                    Open
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() =>
                                                    setSelectedTicket(ticket)
                                                }
                                                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--primary)] hover:bg-[var(--primary)]/10 transition"
                                            >
                                                <Eye size={16} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading &&
                    !error &&
                    filteredTickets.length > 0 && (
                        <div className="border-t border-[var(--border)] px-6 py-4">
                            <p className="text-xs text-[var(--muted-foreground)]">
                                Showing {filteredTickets.length} of {total} tickets
                            </p>
                        </div>
                    )}
            </div>

            {/* Ticket details modal */}
            {selectedTicket && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => setSelectedTicket(null)}
                >
                    <div
                        className="w-full max-w-xl rounded-2xl bg-[var(--card)] text-[var(--card-foreground)] shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-[var(--border)] p-6">
                            <div>
                                <h2 className="text-lg font-bold">
                                    Ticket details
                                </h2>
                                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                                    Ticket #{selectedTicket.id}
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedTicket(null)}
                                className="rounded-lg p-2 hover:bg-[var(--accent)] transition"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-5 p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-[var(--muted)] p-3">
                                    <User
                                        size={20}
                                        className="text-[var(--muted-foreground)]"
                                    />
                                </div>
                                <div>
                                    <p className="text-xs text-[var(--muted-foreground)]">
                                        Submitted by
                                    </p>
                                    <p className="font-semibold mt-1">
                                        {getUserName(selectedTicket)}
                                    </p>
                                    <p className="text-sm text-[var(--primary)]">
                                        {selectedTicket.user?.email ||
                                            `User ID: ${selectedTicket.user_id}`}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">
                                    Subject
                                </p>
                                <p className="font-semibold mt-1">
                                    {selectedTicket.subject}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-[var(--muted-foreground)] mb-2">
                                    Priority
                                </p>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${priorityStyles[selectedTicket.priority]}`}
                                >
                                    {selectedTicket.priority === "high" && (
                                        <AlertCircle size={13} />
                                    )}
                                    {selectedTicket.priority}
                                </span>
                            </div>

                            <div>
                                <p className="text-xs text-[var(--muted-foreground)]">
                                    Message
                                </p>
                                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[var(--foreground)]">
                                    {selectedTicket.message}
                                </p>
                            </div>

                            <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
                                <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                                    <CalendarDays size={15} />
                                    Submitted on{" "}
                                    {new Date(
                                        selectedTicket.created_at
                                    ).toLocaleString()}
                                </div>

                                {selectedTicket.status === "approved" ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-muted,#dcfce7)] px-3 py-1 text-xs font-semibold text-[var(--success,#16a34a)]">
                                        <CheckCircle2 size={13} />
                                        Approved
                                    </span>
                                ) : (
                                    <button
                                        onClick={() =>
                                            handleApprove(selectedTicket.id)
                                        }
                                        disabled={approving}
                                        className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--primary)]/90 disabled:opacity-50 transition"
                                    >
                                        <CheckCircle2 size={16} />
                                        {approving
                                            ? "Approving..."
                                            : "Approve"}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
