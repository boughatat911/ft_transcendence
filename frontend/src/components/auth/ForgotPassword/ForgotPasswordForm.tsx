"use client"

import Link from "next/link";
import { SubmitEvent, useState } from "react";



export default function ForgotPasswordForm() {

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);


    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");

        if (!email.trim()){
            setError("please enter yout emil address");
            return;
        }
    }

        // TODO: connect backend password reset api here
        // Set sumitted to true only after the API confirm
        // that the request was accepted

        if (submitted){
            return (
                <div className="mt-8">
                    <h2 className="text-xl font-bold text-[#141827]">
                        check your email
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-slate-500">
                        {email}
                    </p>

                    <Link
                        href="/signin"
                        className="mt-6 block-lg bg-[#5048E4] py-3 text-center text-sm font-semibold text-white hover:bg-[#4338CA]"
                    >
                        Back to Sign In
                    </Link>
                </div>
            );
        }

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
                    className="mt-5 w-full rounded-lg bg-[#5048E4] py-3 text-sm font-semibold text-white hover:bg-[#4338Ca]"
                >
                    send Reset Link
                </button>

                <div>
                    <Link
                        href="signin"
                        className="text-sm font-medium text-[#5048E4] hover:underline"
                    >
                        Back to Sign In
                    </Link>
                </div>
            </form>
        );
    }