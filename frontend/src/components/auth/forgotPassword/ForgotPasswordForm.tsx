"use client"

import Link from "next/link";
import { SubmitEvent, useState } from "react";



export default function ForgotPasswordForm() {

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (!email.trim()){
            setError("please enter yout emil address");
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/users/forgot-password", {
            method: "POST",
            headers : {
                "Content-type": "application/json",
            },
            body: JSON.stringify({
                email: email.trim(),
            })
            });

            const data = await response.json();
            if (!response.ok){
                const message = Array.isArray(data.message)
                ? data.message(", ") : data.message;
                
                throw new Error( message || "failed to send reset email")
            }

            setSubmitted(true);

        } catch(err){
            setError(
                err instanceof Error ? err.message : "something wend wrong, please try again"
            )
        } finally {
            setLoading(false);
        }

    }


        if (submitted) {
            return (
            <div className="mt-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <svg
                        className="h-6 w-6"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                    >
                    <path d="M20 6 9 17l-5-5" />
                    </svg>
                </div>

                <h2 className="text-xl font-bold text-[#141827]">
                  Check your email
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                  If an account exists for {email}, you will receive
                  a password reset link.
                </p>

                <Link
                    href="/signin"
                    className="mt-6 block w-full rounded-lg bg-[#5048E4] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#4338CA]"
                > 
                    Back to Sign In
                </Link>
            </div>
        );
    }

        // if (submitted){
        //     return (
        //         <div className="mt-8">
        //             <h2 className="text-xl font-bold text-[#141827]">
        //                 check your email
        //             </h2>

        //             <p className="mt-3 text-sm leading-relaxed text-slate-500">
        //                 If an account exists for {email}, you will receive a password
        //                 reset link.
        //             </p>

        //             <Link
        //                 href="/signin"
        //                 className="mt-6 block-lg bg-[#5048E4] py-3 text-center text-sm font-semibold text-white hover:bg-[#4338CA]"
        //             >
        //                 Back to Sign In
        //             </Link>
        //         </div>
        //     );
        // }

        return (
            <form onSubmit={handleSubmit} className="mt-8">
                <label
                    htmlFor="resetEmail"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Email address
                </label>

                <input
                    id="resetEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    autoComplete="email"
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 test-sm text-slate-900 outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigp-100"
                    required
                />

                {error && (
                    <p role="alert" className="mt-2 text-sm text-red-500">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-5 w-full rounded-lg bg-[#5048E4] py-3 text-sm font-semibold text-white hover:bg-[#4338Ca]"
                >
                    {loading ? "Sending..." : "send Reset Link"}
                </button>

                <div>
                    <Link
                        href="/signin"
                        className="text-sm font-medium text-[#5048E4] hover:underline"
                    >
                        Back to Sign In
                    </Link>
                </div>
            </form>
        );
    }