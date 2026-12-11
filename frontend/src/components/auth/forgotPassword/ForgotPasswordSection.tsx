"use client";

import BrandLogo from "../BrandLogo"
import ForgotPasswordForm from "./ForgotPasswordForm"
import { useTranslation } from "@/i18n/TranslationContext";

export default function ForgotPasswordSection (){
    const { t } = useTranslation();

    return(
        <section className="flex min-h-screen items-center justify-center bg-white px-6 py-12">
            <div className="w-full max-w-sm">
                <BrandLogo />

                <h1 className="mt-8 text-2xl font-bold text-[#141827]">
                    {t("auth.forgotPasswordTitle")}
                </h1>

                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {t("auth.forgotPasswordSubtitle")}
                </p>

                <ForgotPasswordForm />
            </div>
        </section>
    )
}