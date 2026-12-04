import ForgotPasswordSection from "@/components/auth/forgotPassword/ForgotPasswordSection"
// import BrandingSection from "@/components/auth/BrandingSection"
import SingupBranding from "@/components/auth/Signup/SingupBranding"

export default function forgotPassword() {

    return(
        <main className="grid min-h-screen lg:grid-cols-2">
            <ForgotPasswordSection />
            {/* <BrandingSection /> */}
            <SingupBranding />
        </main>
    )
}