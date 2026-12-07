"use client"

import { useApiCall } from "@/lib/APICall";
import { useRouter } from "next/navigation";
import { SubmitEvent, useState } from "react";




export default function SingupForm() {

    const router = useRouter();

    const [fullName, setFullName] = useState("");
    // const [businessName, setBusinessName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPasswword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoanding] = useState(false);
    const [success, setSuccess] = useState("");
    const [accepteTerms, setaccepteTerms] = useState(false);

     const apiCall = useApiCall();

    const inputStyle =
        "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100";

    const labelStyle =
        "mb-1.5 clock text-sm ftont-medium text-slate-700";

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (password !== confirmPassword) {
            setError("Password do not match");
            return;
        }

        if (!accepteTerms) {
            setError("you must accept the terms and conditions");
            return;
        }

        setLoanding(true);

        try {
            const response = await apiCall("/api/users/auth/register", {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                },
                body: JSON.stringify({
                    FullName: fullName.trim(),
                    email: email.trim(),
                    password: password,
                    // organization_name: businessName.trim()
                }),
            }
            );


            // console.log("Signup status:", response.status);
            // console.log("Signup OK:", response.ok);

            const responseBody = await response.text();
            // console.log("Signup response:", responseBody);

            if (!response.ok) {
                if (response.status === 409) {
                    throw new Error("an account with this email already exist ");
                }
                if (response.status === 400) {
                    throw new Error("invalid registration details, user already in use")
                }
                throw new Error("Registration failed, please try again");
            }

            setSuccess("account created successfully, please check your email to verify your account");
            // setTimeout(() => {
            //     router.push('./signin');
            // }, 1000);

            // router.push("/signin");

        } catch (err) {
            setError(
                err instanceof Error ? err.message : "something went wrong, please try again"
            );
        } finally {
            setLoanding(false);
        }

    }


    return (
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
                <label htmlFor="fullname" className={labelStyle}>
                    FullName
                </label>
                <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className={inputStyle}
                />
            </div>

            <div>
                <label htmlFor="email" className={labelStyle}>
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@business.com"
                    autoComplete="email"
                    className={inputStyle}
                    required
                />
            </div>

            <div>
                <label htmlFor="password" className={labelStyle}>
                    Password
                </label>

                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Al least 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    className={inputStyle}
                    required
                />
            </div>

            <div>
                <label htmlFor="confirmPassword" className={labelStyle}>
                    Confirm password
                </label>
                <input
                    id="ConfirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPasswword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    className={inputStyle}
                    required
                />
            </div>



            <div className="flex items-start gap-2">
                <input
                    id="accepteTermes"
                    type="checkbox"
                    checked={accepteTerms}
                    onChange={(e) => setaccepteTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#5048E4]"
                />

                <label
                    htmlFor="accepteTerms"
                    className={"cursor-pointer text-sm  " + (!accepteTerms && error ? "text-[#FF0000]" : "text-slate-600")}
                >
                    I agree to the{" "}
                    <a
                        href="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#5048E4] hover:underline"
                    >
                        Terms and conditions
                    </a>
                    {" "}and{" "}
                    <a
                        href="/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#5048E4] hover:underline"
                    >
                        Privacy Policy
                    </a>
                    .
                </label>
            </div>

            {error && (
                <p role="alert" className="text-sm text-red-500">
                    {error}
                </p>
            )}

            {success && (
                <div
                    role="status"
                    className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                >
                    {success}
                </div>
            )}

            <button
                type="submit"
                className="w-full rounded-lg bg-[#5048E4] py-3 text-sm font-semibold text-white hover:bg-[#4338CA]"
                disabled={loading}
            >
                {loading ? "Creating account..." : "Create account"}
                {/* Create account */}
            </button>
        </form>
    )
}