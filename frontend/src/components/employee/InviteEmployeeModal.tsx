"use client";

import { useApiCall } from "@/lib/APICall";
import { useState, SubmitEvent } from "react"
import { useTranslation } from "@/i18n/TranslationContext";


type InviteemployeeProps = {
    isOpen: boolean;
    onClose: () => void;
};

export default function InviteEmployeeModal({
    isOpen,
    onClose,

}: InviteemployeeProps) {

    const { t } = useTranslation();
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");

    const apiCall = useApiCall();
    if (!isOpen) return null;


    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (!email.trim()) {
            setError(t("empExp.errorEnterEmail"));
            return;
        }
        if (!role) {
            setError(t("empExp.errorSelectRole"));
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
            setSuccess(t("empExp.invitationSentDesc", { email: email.trim() }));

        } catch (err) {
            setError(err instanceof Error ?
                err.message : "Something went wrong"
            );
        } finally {
            setLoading(false);

        }
    }
    function handleClose() {
        setSuccess("");
        setError("");
        setEmail("");
        setRole("");
        onClose();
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
                            {t("empExp.inviteEmployeeTitle")}
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            {t("empExp.inviteEmployeeSubtitle")}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t("misc.closeInvitationModal")}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        ✕
                    </button>
                </div>

                {success ? (
                    <div className="mt-8 flex flex-col items-center text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                            <span className="text-3xl text-green-600">✓</span>
                        </div>

                        <h3 className="mt-4 text-lg font-bold text-[#141827]">
                            {t("empExp.invitationSent")}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            {success}
                        </p>

                        <button
                            type="button"
                            onClick={handleClose}
                            className="mt-6 w-full rounded-lg bg-[#5048E4] px-4 py-3 text-sm font-semibold text-white hover:bg-[#4338CA]"
                        >
                            {t("empExp.done")}
                        </button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        <div>
                            <label
                                htmlFor="inviteEmail"
                                className="mb-2 block text-sm font-medium text-slate-700"
                            >
                                {t("empExp.emailAddressLabel")}
                            </label>

                            <input
                                id="inviteEmail"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={t("empExp.emailPlaceholder")}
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
                                {t("empExp.roleLabel")}
                            </label>

                            <select
                                id="inviteRole"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#141827] outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                                required
                            >
                                <option value="">{t("empExp.selectRole")}</option>
                                <option value="manager">{t("empExp.roleManager")}</option>
                                <option value="cachier">{t("empExp.roleCashier")}</option>
                                <option value="accountant">{t("empExp.roleAccountant")}</option>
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
                                {t("empExp.cancel")}
                            </button>

                            <button
                                type="submit"
                                disabled={loading}
                                className="rounded-lg bg-[#5048E4] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
                            >
                                {loading ? t("empExp.sending") : t("empExp.sendInvitation")}
                            </button>
                        </div>
                    </form>
                )}

            </div>
        </div>
    );
}