"use client";

import { useApiCall } from "@/lib/APICall";
import { useState, SubmitEvent } from "react"


type InviteemployeeProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function InviteEmployeeModal({
    isOpen,
    onClose,

}: InviteemployeeProps) {

    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

     const apiCall = useApiCall();

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (!email.trim()) {
            setError("please enter the employee email");
            return;
        }
        if (!role) {
            setError("please select a role");
            return;
        }

        setLoading(true);

        try {

            const response = await apiCall("/api/employee/invite", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-type": "application/json",
                },
                body: JSON.stringify({
                    email: email.trim(),
                    role,
                }),
            }
            );

            const data = await response.json();
            if (!response.ok) {
                const message = Array.isArray(data.message)
                    ? data.message.join(", ") : data.message;

                throw new Error(message || "Failed to send invitation");
            }

            setEmail("");
            setRole("");
            onClose();

        } catch (err) {
            setError(err instanceof Error ?
                err.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="invite-employee-title"
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >

                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2
                            id="invite-employee-title"
                            className="text-xl font-bold text-[#141827]"
                        >
                            Invite employee
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            send an invitaion to join your Sellerflow
                            workspace.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="close invitation modal"
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    <div>
                        <label
                            htmlFor="inviteEmail"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Email address
                        </label>

                        <input
                            id="inviteEmail"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="employee@example.com"
                            autoComplete="email"
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#141827] outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="inviteRole"
                            className="mb-2 block text-sm font-medium text-slate-700"
                        >
                            Role
                        </label>

                        <select
                            id="inviteRole"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#141827] outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                            required
                        >
                            <option value="">Select a role </option>
                            <option value="manager">manager</option>
                            <option value="cachier">cachier</option>
                            <option value="accountant">accountant</option>
                            {/* <option value="SELLER">admin</option> */}
                        </select>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-lg bg-[#5048E4] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
                        >
                            {loading ? "Sending..." : "Send invitation"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}