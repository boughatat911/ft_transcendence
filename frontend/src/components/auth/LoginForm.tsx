"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import SocialLogin from "./SocialLogin";



export default function LoginForm() {

    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remembermMe, setrememberMe] = useState(true);

    const hundlesubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        // authenticate with the backend before navigating
        router.push("/dashboard");
    }
    return (
        <form
            onSubmit={hundlesubmit}
            className="auth-form"
        >
            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@business.com"
                    autoComplete="email"
                    required
                />
            </div>
            <div>
                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                />
            </div>
            <div className="form-row-remember">
                <label className="remember-me-label">
                    <input
                        type="checkbox"
                        checked={remembermMe}
                        onChange={(e) => setrememberMe(e.target.checked)}
                    />
                    <span className="custum-checkbox"/>
                    <span> Remember me </span>
                </label>

                <Link
                    href="/Forgot-password"
                    className="text-sm font-medium text-[#5048E4] hover:underline" 
                >
                    Forgot password?
                </Link>
            </div>
            <button
                type="submit"
                className="auth-btn-submit"
            >
                sign in
            </button>

             <SocialLogin />
            
        </form>
    )
}