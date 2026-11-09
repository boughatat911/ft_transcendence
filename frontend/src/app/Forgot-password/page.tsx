import ForgotPasswordSection from "@/components/auth/ForgotPassword/ForgotPasswordSection"
import BrandingSection from "@/components/auth/BrandingSection"

export default function forgotPassword() {

    return(
        <main className="grid min-h-screen lg:grid-cols-2">
            <ForgotPasswordSection />
            <BrandingSection />
        </main>
    )
}