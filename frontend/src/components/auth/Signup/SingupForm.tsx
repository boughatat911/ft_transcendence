"use client"

import { SubmitEvent, useState } from "react";




export default function SingupForm() {

    const [fullName, setFullName] = useState("");
    const [businessName, setBusinessName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPasswword] = useState("");
    const [error, setError] = useState("");


    const inputStyle = 
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100";

    const labelStyle = 
    "mb-1.5 clock text-sm ftont-medium text-slate-700";

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
    }

    if (password !== confirmPassword){
        setError("Password do not match");
        return;
    }

    // connect to back api register 

    return (
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
                <label htmlFor="fullname" className={labelStyle}>
                    Full name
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
                <label htmlFor="busineessName" className={labelStyle}>
                    business name
                </label>
                
                <input
                    id="businessName"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Enter your business name"
                    autoComplete="organization"
                    className={inputStyle}
                    // required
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

            {error && (
                <p role="alert" className="text-sm text-red-500">
                    {error}
                </p>
            )}

            <button
                type="submit"
                className="w-full rounded-lg bg-[#5048E4] py-3 text-sm font-semibold test-white hover:bg-[#4338CA]"
            >
                Create account
            </button>
        </form>
    )
}