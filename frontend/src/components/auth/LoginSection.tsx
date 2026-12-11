"use client";

import Link from "next/link";
import LoginForm from "./LoginForm";
import Logo from "../logo/logo";
import { useTranslation } from "@/i18n/TranslationContext";


export default function LoginSection() {
    const { t } = useTranslation();

    return (
        <section className="auth-left">
            <div className="absolute top-0 left-0 w-fit ">
                <Logo collapsed={false} theme="light" />
            </div>
            <div className="auth-card">
                <div className="auth-header">
                    <h1>{t("auth.welcomeBack")}</h1>
                    <p>{t("auth.signInManage")}</p>
                </div>

                <LoginForm />

                <div className="auth-footer">
                    <span>{t("auth.newToSellerFlow")} </span>

                    <Link
                        href="/signup"
                        className="auth-footer-link"
                    >
                        {t("auth.createBusinessAccount")}
                    </Link>
                </div>

                <div className="mt-4 flex justify-center gap-4 text-xs text-slate-400">
                    <Link href="/privacy" className="hover:text-indigo-600 transition-colors">{t("auth.privacyPolicy")}</Link>
                    <span>·</span>
                    <Link href="/terms" className="hover:text-indigo-600 transition-colors">{t("auth.termsOfService")}</Link>
                </div>
            </div>
        </section>
    );
}