"use client";

import Link from "next/link";
import SingupForm from "./SingupForm";
import Logo from "@/components/logo/logo";
import { useTranslation } from "@/i18n/TranslationContext";

export default function SignupSection() {
    const { t } = useTranslation();

    return (
        <section className="flex min-h-screen items-center justify-center bg-white px-6 py-12">
            <div className="absolute top-0 left-0 w-fit ">
                <Logo collapsed={false} theme="light" />
            </div>
            <div className="w-full max-w-sm ">
                <h1 className="mt-8 text-2xl font-bold text-[#141827] ">
                    {t("auth.createBusinessAccount")}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    {t("auth.signUpSubtitle")}
                </p>

                <SingupForm />

                <p className="mt-6 text-center text-sm text-slate-500">
                    {t("auth.alreadyHaveAccount")}{" "}
                    <Link
                        href="/signin"
                        className="font-semibold text-[#5048E4] hover:underline"
                    >
                        {t("auth.signIn")}
                    </Link>
                </p>
            </div>
        </section>
    )
}