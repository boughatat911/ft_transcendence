"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import SocialLogin from "./SocialLogin";
import { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";



export default function LoginForm() {

    const router = useRouter();
    const { isLoggedIn, setIsLoggedIn, authUser, setAuthUser } = useContext(AuthContext)

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remembermMe, setrememberMe] = useState(true);


    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const hundlesubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try{

            const response = await fetch("http://localhost:5000/users/auth/login", {
                method: "POST",
                headers: {
                    "Content-type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                })
            });

    

            const data = await response.json();
            if (!response.ok){

                if (response.status === 401 || response.status === 400){
                    throw new Error("Invalid email or password");
                }

                // throw new Error ("Login failed, please try again");
            }

            // if (data.user.organization_id == null) {
            //     router.push("/create-org")
            //     return;
            // }

            // if (data.message === "Verification token has been sent to your email, please verify your email address"){
            //     setError(data.message);
            //     return;
            // }

            if (data.message === "Login successful") {
                setIsLoggedIn(true)
                setAuthUser(data.user)

                router.push("/dashboard");
                router.refresh();
            }

        }
        catch(err){
            setError(
                err instanceof Error ? err.message : "Something went wrong, please try again"
            );
        } finally{
            setLoading(false);
        }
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
                    href="/forgot-password"
                    className="text-sm font-medium text-[#5048E4] hover:underline" 
                >
                    Forgot password?
                </Link>
            </div>
            
            {error && (
                <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                    {error}
                </div>
            )}

            <button
                type="submit"
                className="auth-btn-submit"
                disabled= {loading}
            >
                {loading ? "Signing in ..." : "Sign in"}
                {/* sign in */}
            </button>

             <SocialLogin />
            
        </form>
    )
}