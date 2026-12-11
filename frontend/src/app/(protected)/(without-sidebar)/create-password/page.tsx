
"use client";

import { useState, useId } from "react";
import { useRouter } from "next/navigation";
import { useApiCall } from "@/lib/APICall";
import { Lock, Eye, EyeOff, Loader2, Check, X } from "lucide-react";
import { useTranslation } from "@/i18n/TranslationContext";

const REQUIREMENT_KEYS = ["auth.req8Chars", "auth.reqUppercase", "auth.reqLowercase", "auth.reqNumber"] as const;
const requirementTests = [
    (p: string) => p.length >= 8,
    (p: string) => /[A-Z]/.test(p),
    (p: string) => /[a-z]/.test(p),
    (p: string) => /\d/.test(p),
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
    const { t } = useTranslation();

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
                    aria-label={visible ? t("auth.hidePassword") : t("auth.showPassword")}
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
            {REQUIREMENT_KEYS.map((labelKey, i) => {
                const met = requirementTests[i](password);

                return (
                    <span
                        key={labelKey}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors ${met ? "text-emerald-600" : "text-slate-400"
                            }`}
                    >
                        {met ? <Check size={12} /> : <X size={12} />}
                        {t(labelKey)}
                    </span>
                );
            })}
        </div>
    );
}

export default function CreatePasswordPage() {
    const { t } = useTranslation();
    const apiCall = useApiCall();
    const router = useRouter();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errors, setErrors] = useState<Record<string, string | undefined>>({});
    const [loading, setLoading] = useState(false);

    const validate = (): boolean => {
        const errs: Record<string, string | undefined> = {};

        if (!password) errs.password = t("auth.newPasswordRequired");
        else if (password.length < 8) errs.password = t("auth.atLeast8Chars");
        else if (password.length > 64) errs.password = t("auth.passwordMaxLength");
        else if (!/[A-Z]/.test(password)) errs.password = t("auth.needsUppercase");
        else if (!/[a-z]/.test(password)) errs.password = t("auth.needsLowercase");
        else if (!/\d/.test(password)) errs.password = t("auth.needsNumber");

        if (!confirmPassword) errs.confirmPassword = t("auth.confirmPasswordRequired");
        else if (password !== confirmPassword) errs.confirmPassword = t("auth.passwordsDontMatch");

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!validate()) return;

        try {
            setLoading(true);

            const res = await apiCall("/api/users/auth/create-password", {
                method: "PATCH",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ password }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || t("auth.failedCreatePassword"));
            }

            router.replace("/create-org");
        } catch (err) {
            setErrors((e) => ({
                ...e,
                submit: err instanceof Error ? err.message : t("errors.unknownError"),
            }));
        } finally {
            setLoading(false);
        }
    };

    const allRequirementsMet = requirementTests.every((test) => test(password));
    const passwordsMatch = password === confirmPassword && confirmPassword !== "";
    const canSubmit = allRequirementsMet && passwordsMatch;

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

                <div className="mb-6 flex size-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                    <Lock size={24} />
                </div>

                <h1 className="text-2xl font-bold text-slate-900">
                    {t('auth.createPasswordTitle')}
                </h1>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                    {t('auth.googleReadyDesc')}
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">

                    <div className="space-y-2">
                        <PasswordInput
                            label={t('auth.password')}
                            value={password}
                            onChange={(v) => {
                                setPassword(v);
                                setErrors((e) => ({ ...e, password: undefined, submit: undefined }));
                            }}
                            placeholder={t('auth.passwordPlaceholder')}
                            error={errors.password}
                        />

                        <RequirementChecks password={password} />
                    </div>

                    <div>
                        <PasswordInput
                            label={t('auth.confirmPassword')}
                            value={confirmPassword}
                            onChange={(v) => {
                                setConfirmPassword(v);
                                setErrors((e) => ({ ...e, confirmPassword: undefined, submit: undefined }));
                            }}
                            placeholder={t('auth.confirmPasswordPlaceholder')}
                            error={errors.confirmPassword}
                        />

                        {confirmPassword && (
                            <span className={`mt-2 inline-flex items-center gap-1 text-[11px] font-medium ${passwordsMatch ? "text-emerald-600" : "text-red-500"
                                }`}>
                                {passwordsMatch ? <Check size={12} /> : <X size={12} />}
                                {passwordsMatch ? t('auth.passwordsMatch') : t('auth.passwordsDontMatch')}
                            </span>
                        )}
                    </div>

                    {errors.submit && (
                        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {errors.submit}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !canSubmit}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                {t('auth.creatingPassword')}
                            </>
                        ) : (
                            t('auth.createPassword')
                        )}
                    </button>

                </form>
            </div>
        </div>
    );
}
