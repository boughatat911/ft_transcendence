"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useState, useId } from "react";
import { Eye, EyeOff, Check, X } from "lucide-react";
import SocialLogin from "@/components/auth/SocialLogin";

const requirements = [
    { label: "8+ characters", test: (p: string) => p.length >= 8 },
    { label: "Uppercase (A-Z)", test: (p: string) => /[A-Z]/.test(p) },
    { label: "Lowercase (a-z)", test: (p: string) => /[a-z]/.test(p) },
    { label: "Number (0-9)", test: (p: string) => /\d/.test(p) },
];

function PasswordInput({
    label,
    value,
    onChange,
    placeholder,
    error,
}: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    placeholder: string;
    error?: string;
}) {
    const id = useId();
    const [visible, setVisible] = useState(false);

    return (
        <div>
            <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-700">
                {label}
            </label>

            <div className="relative">
                <input
                    id={id}
                    type={visible ? "text" : "password"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    maxLength={64}
                    autoComplete="new-password"
                    aria-invalid={!!error}
                    className={`w-full rounded-lg border bg-white px-4 py-3 pr-10 text-sm text-[#141827] outline-none transition focus:ring-2 ${error
                        ? "border-red-400 focus:ring-red-50"
                        : "border-slate-200 focus:border-[#5048E4] focus:ring-indigo-100"
                        }`}
                />

                <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setVisible((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={visible ? "Hide password" : "Show password"}
                >
                    {visible ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
            </div>

            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
}

function RequirementChecks({ password }: { password: string }) {
    if (!password) return null;

    return (
        <div className="flex flex-wrap gap-x-3 gap-y-1">
            {requirements.map((req) => {
                const met = req.test(password);

                return (
                    <span
                        key={req.label}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors ${met ? "text-emerald-600" : "text-slate-400"
                            }`}
                    >
                        {met ? <Check size={12} /> : <X size={12} />}
                        {req.label}
                    </span>
                );
            })}
        </div>
    );
}

export default function AccepteInvitationPage() {


    const searchParam = useSearchParams();

    const token = searchParam.get("token");

    const [fullName, setFullName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const allRequirementsMet = requirements.every((r) => r.test(password));
    const passwordsMatch = password === confirmPassword && confirmPassword !== "";

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!token) {
            setError("invalid invitation link, Token is missing");
            return;
        }

        if (!fullName.trim()) {
            setError("please enter your full name");
            return;
        }

        if (!allRequirementsMet) {
            setError("Password must be 8–64 characters and include an uppercase letter, a lowercase letter, and a number");
            return;
        }

        if (password !== confirmPassword) {
            setError("passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/employee/accept-invitation", {
                method: "POST",
                headers: {
                    "Content-type": "application/json",
                },
                body: JSON.stringify({
                    token,
                    fullName: fullName.trim(),
                    password,
                })
            }
            );

            const data = await response.json();
            if (!response.ok) {
                const message = Array.isArray(data.message)
                    ? data.message.join(", ") : data.message;

                throw new Error(message || "failled to accepe invitation");
            }

            setSuccess("your account has been created successfylly, Redirecting to sign in ...");

            setPassword("");
            setConfirmPassword("");

        } catch (err) {
            setError(err instanceof Error ? err.message :
                "Something went wrong, please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    const inputStyle = "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-[#141827] outline-none transition focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100";

    return (

        <main className="flex min-h-screen items-center justify-center bg-[#F8F9FC] px-4 py-10">
            <div className="w-full max-w-md">


                <div className="mb-8 flex items-center justify-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5048E4] text-xl font-bold text-white">
                        S
                    </div>
                    <span className="text-xl font-bold text-[#141827]">
                        SellerFlow
                    </span>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <h1 className="text-2xl font-bold text-[#141827]">
                        join your team
                    </h1>

                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        you've been invited to join a SellerFlow workspace.
                        Create your account to get started.
                    </p>

                    {!token ? (
                        <div
                            className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-600"
                            role="alert"
                        >
                            Invalid invitation link, please ask your organization
                            owner to send a new invitation.
                        </div>
                    ) : success ? (
                        <div className="mt-6 space-y-4">
                            <p
                                role="status"
                                className="rounded-lg bg-green-50 p-4 text-sm text-green-700"
                            >
                                {success}
                            </p>

                            <Link
                                href="/signin"
                                className="block rounded-lg bg-[#5048E4] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#4338CA]"
                            >
                                Go to sign in
                            </Link>
                        </div>
                    ) : (
                        <>
                        <form
                            onSubmit={handleSubmit}
                            className="mt-7 space-y-5"
                        >
                            <div>
                                <label
                                    htmlFor="FullName"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Full Name
                                </label>

                                <input
                                    id="FullName"
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Enter your full name"
                                    autoComplete="name"
                                    className={inputStyle}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <PasswordInput
                                    label="Password"
                                    value={password}
                                    onChange={(v) => { setPassword(v); setError(""); }}
                                    placeholder="Enter your password"
                                />

                                <RequirementChecks password={password} />
                            </div>

                            <div>
                                <PasswordInput
                                    label="Confirm password"
                                    value={confirmPassword}
                                    onChange={(v) => { setConfirmPassword(v); setError(""); }}
                                    placeholder="Confirm your password"
                                />

                                {confirmPassword && (
                                    <span className={`mt-2 inline-flex items-center gap-1 text-[11px] font-medium ${passwordsMatch ? "text-emerald-600" : "text-red-500"}`}>
                                        {passwordsMatch ? <Check size={12} /> : <X size={12} />}
                                        {passwordsMatch ? "Passwords match" : "Passwords don't match"}
                                    </span>
                                )}
                            </div>

                            {error && (
                                <p
                                    role="alert"
                                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                                >
                                    {error}
                                </p>
                            )}


                            <button
                                type="submit"
                                disabled={loading || !allRequirementsMet || !passwordsMatch}
                                className="w-full rounded-lg bg-[#5048E4] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? "accepting invitation ..." :
                                    "Accept invitation"}
                            </button>
                        </form>

                        <div className="mt-5">
                            <SocialLogin invitationtoken={token} />

                            <p className="mt-3 text-center text-xs text-slate-500">
                                use the Google account associated
                                with your invitation email.
                            </p>
                        </div>
                        </>
                    )}

                    {!success && (
                        <p className="mt-6 text-center text-sm text-slate-500">
                            Aleready have an account? {" "}
                            <Link
                                href="/signin"
                                className="font-semibold text-[#5048E4] hover:underline"
                            >
                                sign in
                            </Link>
                        </p>
                    )}
                </div>
            </div>
        </main>
    )

}