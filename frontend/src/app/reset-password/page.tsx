import BrandingSection from "@/components/auth/BrandingSection"
import ResetPasswordSection from "@/components/auth/reset-password/ResetPasswordSection"

export default function ResetPasswordPgae(){
    return (
        <main className="grid min-h-screen lg:grid-cols-2">
            <ResetPasswordSection />
            <BrandingSection />
        </main>
    )
}