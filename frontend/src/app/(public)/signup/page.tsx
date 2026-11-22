// 'use client';

import SingupBranding from "@/components/auth/Signup/SingupBranding";
import SignupSection from "@/components/auth/Signup/SingupSection";

export default function SingupPage() {

    return (
        < main className="grid min-h-screen lg:grid-cols-2">
            <SignupSection />
            <SingupBranding />
        </ main>
    )
}
