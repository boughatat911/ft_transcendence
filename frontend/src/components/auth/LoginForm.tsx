"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import SocialLogin from "./SocialLogin";
import { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";
import { useApiCall } from "@/lib/APICall";
import { useTranslation } from "@/i18n/TranslationContext";



export default function LoginForm() {
    const { t } = useTranslation();
    const router = useRouter();
    const { isLoggedIn, setIsLoggedIn, authUser, setAuthUser, setHasOrg } = useContext(AuthContext)

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remembermMe, setrememberMe] = useState(true);

     const apiCall = useApiCall();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const hundlesubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {

            const response = await apiCall("/api/users/auth/login", {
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
            if (!response.ok) {

                if (response.status === 401 || response.status === 400) {
                    throw new Error(t("auth.invalidEmailOrPassword"));
                }
            }

            if (data.message === "Login successful") {
                setIsLoggedIn(true)
                setAuthUser(data.user)
                setHasOrg(data.user.organization_id != null ? true : false)
            }

        }
        catch (err) {
            setError(
                err instanceof Error ? err.message : t("auth.somethingWentWrong")
            );
        } finally {
            setLoading(false);
        }
    }
    return (
        <form
            onSubmit={hundlesubmit}
            className="auth-form"
        >
            <div className="form-group">
                <label htmlFor="email">{t("auth.email")}</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("auth.emailPlaceholder")}
                    autoComplete="email"
                    required
                />
            </div>
            <div>
                <label htmlFor="password">{t("auth.password")}</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("auth.passwordPlaceholder")}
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
                    <span className="custum-checkbox" />
                    <span> {t("auth.rememberMe")} </span>
                </label>

                <Link
                    href="/forgot-password"
                    className="text-sm font-medium text-[#5048E4] hover:underline"
                >
                    {t("auth.forgotPassword")}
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
                disabled={loading}
            >
                {loading ? t("auth.signingIn") : t("auth.signIn")}
                {/* sign in */}
            </button>

            <SocialLogin />

        </form>
    )
}