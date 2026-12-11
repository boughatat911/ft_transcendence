
"use client";

import { useState, useId } from "react";
import { useApiCall } from "@/lib/APICall";
import { Eye, EyeOff, Check, X } from "lucide-react";
import { useTranslation } from "@/i18n/TranslationContext";

const requirements = [
    { labelKey: "auth.req8Chars", test: (p: string) => p.length >= 8 },
    { labelKey: "auth.reqUppercase", test: (p: string) => /[A-Z]/.test(p) },
    { labelKey: "auth.reqLowercase", test: (p: string) => /[a-z]/.test(p) },
    { labelKey: "auth.reqNumber", test: (p: string) => /\d/.test(p) },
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
            <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">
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
                    autoComplete="off"
                    aria-invalid={!!error}
                    className={`h-[38px] w-full rounded-lg border bg-white px-3 pr-9 text-[13.5px] outline-none transition-colors focus:ring-[3px] ${error
                        ? "border-red-400 focus:ring-red-50"
                        : "border-slate-200 focus:border-indigo-600 focus:ring-indigo-50"
                        }`}
                />

                <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setVisible((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={visible ? "Hide" : "Show"}
                >
                    {visible ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
            </div>

            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
    );
}

function RequirementChecks({ password }: { password: string }) {
    const { t } = useTranslation();
    if (!password) return null;

    return (
        <div className="flex flex-wrap gap-x-3 gap-y-1">
            {requirements.map((req) => {
                const met = req.test(password);

                return (
                    <span
                        key={req.labelKey}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors ${met ? "text-emerald-600" : "text-slate-400"
                            }`}
                    >
                        {met ? <Check size={12} /> : <X size={12} />}
                        {t(req.labelKey)}
                    </span>
                );
            })}
        </div>
    );
}

export default function SingupForm() {
    const { t } = useTranslation();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [errors, setErrors] = useState<Record<string, string | undefined>>({});
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [accepteTerms, setAccepteTerms] = useState(false);

    const apiCall = useApiCall();

    const inputStyle =
        "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#5048E4] focus:ring-2 focus:ring-indigo-100";

    const labelStyle =
        "mb-1.5 block text-sm font-medium text-slate-700";

    const validate = (): boolean => {
        const errs: Record<string, string | undefined> = {};

        if (!password) errs.password = t("auth.newPasswordRequired");
        else if (password.length < 8) errs.password = t("auth.atLeast8Chars");
        else if (password.length > 64) errs.password = t("auth.max64Chars");
        else if (!/[A-Z]/.test(password)) errs.password = t("auth.needsUppercase");
        else if (!/[a-z]/.test(password)) errs.password = t("auth.needsLowercase");
        else if (!/\d/.test(password)) errs.password = t("auth.needsNumber");

        if (!confirmPassword) errs.confirmPassword = t("auth.pleaseConfirmPassword");
        else if (password !== confirmPassword) errs.confirmPassword = t("auth.passwordsDontMatch");

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setErrors({});
        setSuccess("");

        if (!validate()) return;

        if (!accepteTerms) {
            setErrors({ terms: t("auth.mustAcceptTerms") });
            return;
        }

        setLoading(true);

        try {
            const response = await apiCall("/api/users/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    FullName: fullName.trim(),
                    email: email.trim(),
                    password,
                }),
            });

            if (!response.ok) {
                if (response.status === 409) {
                    throw new Error(t("auth.accountAlreadyExists"));
                }

                if (response.status === 400) {
                    throw new Error(t("auth.invalidRegistration"));
                }

                throw new Error(t("auth.registrationFailed"));
            }

            setSuccess(t("auth.accountCreatedSuccess"));

        } catch (err) {
            setErrors({
                submit: err instanceof Error
                    ? err.message
                    : t("auth.somethingWentWrong"),
            });
        } finally {
            setLoading(false);
        }
    };

    const allRequirementsMet = requirements.every((r) => r.test(password));
    const passwordsMatch = password === confirmPassword && confirmPassword !== "";
    const canSubmit = allRequirementsMet && passwordsMatch;

    return (
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">

            <div>
                <label htmlFor="fullName" className={labelStyle}>
                    {t("auth.fullName")}
                </label>

                <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("auth.enterFullName")}
                    autoComplete="name"
                    required
                    className={inputStyle}
                />
            </div>

            <div>
                <label htmlFor="email" className={labelStyle}>
                    {t("auth.email")}
                </label>

                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("auth.emailPlaceholder")}
                    autoComplete="email"
                    className={inputStyle}
                    required
                />
            </div>

            <div className="space-y-2">
                <PasswordInput
                    label={t("auth.password")}
                    value={password}
                    onChange={(v) => {
                        setPassword(v);
                        setErrors((e) => ({ ...e, password: undefined, submit: undefined }));
                    }}
                    placeholder={t("auth.passwordPlaceholder")}
                    error={errors.password}
                />

                <RequirementChecks password={password} />
            </div>

            <div>
                <PasswordInput
                    label={t("auth.confirmPassword")}
                    value={confirmPassword}
                    onChange={(v) => {
                        setConfirmPassword(v);
                        setErrors((e) => ({ ...e, confirmPassword: undefined, submit: undefined }));
                    }}
                    placeholder={t("auth.confirmPasswordPlaceholder")}
                    error={errors.confirmPassword}
                />

                {confirmPassword && (
                    <span className={`mt-2 inline-flex items-center gap-1 text-[11px] font-medium ${passwordsMatch ? "text-emerald-600" : "text-red-500"
                        }`}>
                        {passwordsMatch ? <Check size={12} /> : <X size={12} />}
                        {passwordsMatch ? t("auth.passwordsMatch") : t("auth.passwordsDontMatch")}
                    </span>
                )}
            </div>

            <div className="flex items-start gap-2">
                <input
                    id="accepteTerms"
                    type="checkbox"
                    checked={accepteTerms}
                    onChange={(e) => {
                        setAccepteTerms(e.target.checked);
                        setErrors((errors) => ({ ...errors, terms: undefined }));
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#5048E4]"
                />

                <label
                    htmlFor="accepteTerms"
                    className={`cursor-pointer text-sm ${errors.terms
                        ? "text-red-500"
                        : "text-slate-600"
                        }`}
                >
                    {t("auth.iAgreeTo")}{" "}
                    <a
                        href="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#5048E4] hover:underline"
                    >
                        {t("auth.termsAndConditions")}
                    </a>
                    {" "}{t("common.and")}{" "}
                    <a
                        href="/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#5048E4] hover:underline"
                    >
                        {t("auth.privacyPolicy")}
                    </a>
                    .
                </label>
            </div>

            {errors.terms && (
                <p role="alert" className="text-xs text-red-600">
                    {errors.terms}
                </p>
            )}

            {errors.submit && (
                <p role="alert" className="text-sm text-red-500">
                    {errors.submit}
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
                disabled={loading || !canSubmit}
                className="w-full rounded-lg bg-[#5048E4] py-3 text-sm font-semibold text-white hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-50"
            >
                {loading ? t("auth.creatingAccount") : t("auth.createAccount")}
            </button>
        </form>
    );
}
