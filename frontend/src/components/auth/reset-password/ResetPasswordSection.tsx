"use client";

import { Suspense } from "react"
import BrandLogo from "../BrandLogo"
import ResetPasswordForm from "./ResetPasswordForm"
import { useTranslation } from "@/i18n/TranslationContext";

export default function ResetPasswordSection(){
    const { t } = useTranslation();

    return (
        <section className="flex min-h-screen flex-col bg-white px-6 py-8 sm:px-12 lg:px-16">
            <BrandLogo/>

            <div className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-md">
                    <h1 className="text-3xl font-bold tracking-tight text-[#141827]">
                        {t("auth.resetPassword")}
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-slate-500">
                        {t("auth.resetPasswordSubtitle")}
                    </p>

                    <Suspense fallback={<p>{t("common.loading")}</p>}>
                        <ResetPasswordForm />
                    </Suspense>
                </div>
            </div>
        </section>
    )
}