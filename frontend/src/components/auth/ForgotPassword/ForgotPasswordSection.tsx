import BrandLogo from "../BrandLogo"
import ForgotPasswordForm from "./ForgotPasswordForm"


export default function ForgotPasswordSection (){

    return(
        <section className="flex min-h-screen items-center justify-center bg-white px-6 py-12">
            <div className="w-full max-w-sm">
                <BrandLogo />

                <h1 className="mt-8 text-2xl font-bold text-[#141827]">
                    Forgot your password?
                </h1>

                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    Don't worry. Enter your email and we'll
                    send you instruction teo reset your password
                </p>

                <ForgotPasswordForm />
            </div>
        </section>
    )
}