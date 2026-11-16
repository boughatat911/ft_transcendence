"use client"

import Link from "next/link";
import { useSearchParams } from "next/navigation"
import { useState, SubmitEvent } from "react";


const requirements = [
  {
    label: "At least 8 characters",
    test: (value: string) => value.length >= 8,
  },
  {
    label: "At least one uppercase letter",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    label: "At least one lowercase letter",
    test: (value: string) => /[a-z]/.test(value),
  },
  {
    label: "At least one number",
    test: (value: string) => /\d/.test(value),
  },
  {
    label: "At least one special character",
    test: (value: string) => /[^A-Za-z0-9\s]/.test(value),
  },
];

export default function ResetPasswordForm(){
    
    const searchParams = useSearchParams();
    
    const id = searchParams.get("id");
    const token = searchParams.get("token");

    const [password, SetPassword] = useState("");
    const [ConfirmPassword, SetConfirmPassword] = useState("");

    const [ShowPassword, SetShowPassword] = useState(false);
    const [ShowConfirmPassword, SetShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, SetSubmitted] = useState(false);


    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {

        e.preventDefault();
        setError("");

        if (!id || !token){
            setError("invalid pasword reset link");
            return;
        }

        if (!password){
            setError("please enter new password");
            return;
        }

        if (password.length < 6){
            setError("password must contain at least 6 caracters");
        }

        if (password !== ConfirmPassword){
            setError("passwords don't match");
            return;
        }

        setLoading(true);

        try{
            const response = await fetch("http://localhost:5000/users/reset-password",
                {
                    method: "POST",
                    headers: {
                        "Content-type": "application/json",
                    },
                    body: JSON.stringify({
                        userId: Number(id),
                        resetPasswordToken: token,
                        newPassword: password
                    }),
                }
            );

            const data = await response.json();
            if (!response.ok){
                const message = Array.isArray(data.message)
                ? data.message.join(", ") : data.message;
                
                throw new Error ( message || "Failled to reset password");
            }
            

            SetSubmitted(true);
            
        } catch(err){
            setError(
                err instanceof Error ? err.message : "Something went wrong, please try again"
            );
        } finally {
            setLoading(false);
        }
    }

        if (submitted){
            return (
                <div className="mt-8 text-center">
                    <div className="mt-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                        <svg
                            className="h-7 w-7"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                        >
                            <path d="M20 6 9 17l-5-5" />
                        </svg>
                    </div>

                    <h2 className="text-2xl font-bold text-[#141827]">
                        password updated
                    </h2>

                    <p className="mt-3 text-sm leading-relaxed text-slate-500">
                        your password has been change successfully.
                        you can now sign in with your new password
                    </p>

                    <Link
                    href="/signin"
                    className="mt-7 block rounded-lg bg-[#5048E4] py-3 text-center text-sm font-semibold text-white hover:bg-[#4338CA]"
                    >
                        Continue to Sign in
                    </Link>
                </div>
            );
        }

        return (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                 {/* New password */}
                <div>
                    <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-slate-700"
                    >
                        New password
                    </label>


                    <div className="relative">
                        <input
                            id="password"
                            type={ShowPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => SetPassword(e.target.value)}
                            placeholder="Enter your new password"
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-16 text-sm text-[#141827] outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                            required
                        />

                        <button
                            type="button"
                            onClick={() => SetShowPassword(!ShowPassword)}
                            className="absolute inset-y-0 right-3 text-xs font-medium text-slate-500 hover:text-[#5048E4]"
                        >
                            {ShowPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>

                 {/* confirm password */}
                <div>
                    <label
                    htmlFor="confirmPassword"
                    className="mb-2 bloc text-sm font-meduim text-slate-700"
                    >
                        Confirm new password
                    </label>

                    <div className="relative">
                        <input
                            id="confirmPasword"
                            type={
                                ShowConfirmPassword ? "text" : "password"
                            }
                            value={ConfirmPassword}
                            onChange={(e) => SetConfirmPassword(e.target.value)}
                            placeholder="Re-enter your new password"
                            autoComplete="new-password"
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-16 text-sm text-[#141827] outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100"
                            required
                        />

                        <button
                            type="button"
                            onClick={() => SetShowConfirmPassword(!ShowConfirmPassword)}
                            className="absolute inset-y-0 right-3 text-xs font-medium text-slate-500 hover:text-[#5048E4]"
                        >
                            {ShowConfirmPassword ? "Hide" : "Show"}
                        </button>
                    </div>

                    {ConfirmPassword.length > 0 && (
                        <p
                        className={`mt-2 text-xs ${
                            password === ConfirmPassword
                            ? "text-emerald-600" :
                            "text-red-500"
                        }`}
                        >
                            {password === ConfirmPassword
                            ? "✓ password match"
                            : "password don't match" }
                        </p>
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
                disabled={loading}
                className="w-full rounded-lg bg-[#5048E4] py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? "updating password..." : "Reset Password"}
                </button>

                <div>
                    <Link
                    href="/signin"
                    className="text-sm font-medium text-[#5048E4] hover:underline"
                    >
                        ← Back to Sign in
                    </Link>
                </div>
            </form>
        )
    }