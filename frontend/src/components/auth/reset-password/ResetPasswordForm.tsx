"use client"

import { useApiCall } from "@/lib/APICall";
import Link from "next/link";
import { useSearchParams } from "next/navigation"
import { useState, useId } from "react";
import { Eye, EyeOff, Check, X } from "lucide-react";
import { useTranslation } from "@/i18n/TranslationContext";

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
                    className={`w-full rounded-lg border bg-white px-4 py-3 pr-16 text-sm text-[#141827] outline-none transition-colors focus:ring-2 ${error
                        ? "border-red-400 focus:ring-red-50"
                        : "border-slate-200 focus:border-[#5048E4] focus:ring-indigo-100"
                        }`}
                />

                <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setVisible((v) => !v)}
                    className="absolute inset-y-0 right-3 text-xs font-medium text-slate-500 hover:text-[#5048E4]"
                    aria-label={visible ? "Hide password" : "Show password"}
                >
                    {visible ? <EyeOff size={15} /> : <Eye size={15} />}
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

export default function ResetPasswordForm() {
    const { t } = useTranslation();

    const searchParams = useSearchParams();

    const id = searchParams.get("id");
    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [errors, setErrors] = useState<Record<string, string | undefined>>({});
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const apiCall = useApiCall();

    const allRequirementsMet = requirements.every((r) => r.test(password));
    const passwordsMatch = password === confirmPassword && confirmPassword !== "";
    const canSubmit = allRequirementsMet && passwordsMatch;

    const validate = (): boolean => {
        const errs: Record<string, string | undefined> = {};

        if (!password) errs.password = "New password is required";
        else if (password.length < 8) errs.password = "At least 8 characters";
        else if (password.length > 64) errs.password = "Maximum 64 characters";
        else if (!/[A-Z]/.test(password)) errs.password = "Needs an uppercase letter";
        else if (!/[a-z]/.test(password)) errs.password = "Needs a lowercase letter";
        else if (!/\d/.test(password)) errs.password = "Needs a number";

        if (!confirmPassword) errs.confirmPassword = "Please confirm your password";
        else if (password !== confirmPassword) errs.confirmPassword = "Passwords don't match";

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {

        e.preventDefault();
        setErrors({});

        if (!id || !token) {
            setErrors({ submit: t("auth.invalidOrExpiredToken") });
            return;
        }

        if (!validate()) return;

        setLoading(true);

        try {
            const response = await apiCall("/api/users/reset-password",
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
            if (!response.ok) {
                const message = Array.isArray(data.message)
                    ? data.message.join(", ") : data.message;

                throw new Error(message || t("auth.registrationFailed"));
            }

            setSubmitted(true);

        } catch (err) {
            setErrors({
                submit: err instanceof Error ? err.message : t("auth.somethingWentWrong")
            });
        } finally {
            setLoading(false);
        }
    }

    if (submitted) {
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
                    {t("auth.passwordResetSuccess")}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    {t("auth.passwordResetSuccessDesc")}
                </p>

                <Link
                    href="/signin"
                    className="mt-7 block rounded-lg bg-[#5048E4] py-3 text-center text-sm font-semibold text-white hover:bg-[#4338CA]"
                >
                    {t("auth.continueToSignIn")}
                </Link>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
                <PasswordInput
                    label={t("auth.newPassword")}
                    value={password}
                    onChange={(v) => {
                        setPassword(v);
                        setErrors((e) => ({ ...e, password: undefined, submit: undefined }));
                    }}
                    placeholder={t("auth.newPasswordPlaceholder")}
                    error={errors.password}
                />

                <RequirementChecks password={password} />
            </div>

            <div>
                <PasswordInput
                    label={t("auth.confirmNewPassword")}
                    value={confirmPassword}
                    onChange={(v) => {
                        setConfirmPassword(v);
                        setErrors((e) => ({ ...e, confirmPassword: undefined, submit: undefined }));
                    }}
                    placeholder={t("auth.confirmNewPasswordPlaceholder")}
                    error={errors.confirmPassword}
                />

                {confirmPassword && (
                    <span className={`mt-2 inline-flex items-center gap-1 text-[11px] font-medium ${passwordsMatch ? "text-emerald-600" : "text-red-500"
                        }`}>
                        {passwordsMatch ? <Check size={12} /> : <X size={12} />}
                        {passwordsMatch ? `${t("auth.passwordsMatch")}` : t("auth.passwordsDontMatch")}
                    </span>
                )}
            </div>

            {errors.submit && (
                <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                    {errors.submit}
                </p>
            )}

            <button
                type="submit"
                disabled={loading || !canSubmit}
                className="w-full rounded-lg bg-[#5048E4] py-3 text-sm font-semibold text-white transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-50"
            >
                {loading ? t("auth.resetting") : t("auth.resetPasswordBtn")}
            </button>

            <div>
                <Link
                    href="/signin"
                    className="text-sm font-medium text-[#5048E4] hover:underline"
                >
                    ← {t("auth.backToSignIn")}
                </Link>
            </div>
        </form>
    )
}
