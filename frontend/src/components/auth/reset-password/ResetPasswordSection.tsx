import { Suspense } from "react"
import BrandLogo from "../BrandLogo"
import ResetPasswordForm from "./ResetPasswordForm"

export default function ResetPasswordSection(){
    return (
        <section className="flex min-h-screen flex-col bg-white px-6 py-8 sm:px-12 lg:px-16">
            <BrandLogo/>

            <div className="flex flex-1 items-center justify-center">
                <div className="w-full max-w-md">
                    <h1 className="text-3xl font-bold tracking-tight text-[#141827]">
                        Create new password
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-slate-500">
                        chose a strong password to secure your SellerFlow account
                    </p>

                    <Suspense fallback={<p>Loading...</p>}>
                        <ResetPasswordForm />
                    </Suspense>
                </div>   
            </div>
        </section>
    )
}