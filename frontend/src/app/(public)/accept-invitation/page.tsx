"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import SocialLogin from "@/components/auth/SocialLogin";


export default function AccepteInvitationPage() {


    const searchParam = useSearchParams();

    const token = searchParam.get("token");

    const [fullName, setFullName] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!token) {
            setError("invalid invitation link, Token is missing");
            return;
        }

        if (!fullName.trim()) {
            setError("please enter you full name");
            return;
        }

        if (password.length < 8) {
            setError("password must contain at least 8 chracters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("password do not match");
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

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    password
                                </label>

                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="at least 8 characters"
                                    autoComplete="new-password"
                                    minLength={8}
                                    className={inputStyle}
                                    required
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="confirmPassword"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Confirm password
                                </label>

                                <input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="confirm your password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    className={inputStyle}
                                    required
                                />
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
                                disabled={loading}
                                className="w-full rounded-lg bg-[#5048E4] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "accepting invitaion ..." :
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