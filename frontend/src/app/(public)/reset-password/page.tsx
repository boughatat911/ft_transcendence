import ResetPasswordSection from "@/components/auth/reset-password/ResetPasswordSection"
import SingupBranding from "@/components/auth/Signup/SingupBranding"

export default function ResetPasswordPgae(){
    return (
        <main className="grid min-h-screen lg:grid-cols-2">
            <ResetPasswordSection />
            <SingupBranding />
        </main>
    )
}