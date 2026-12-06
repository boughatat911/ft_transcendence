import Link from "next/link";
import SingupForm from "./SingupForm";
import Logo from "@/components/logo/logo";


export default function SignupSection() {

    return (
        <section className="flex min-h-screen items-center justify-center bg-white px-6 py-12">
            <div className="absolute top-0 left-0 w-fit ">
                <Logo collapsed={false} theme="light" />
            </div>
            <div className="w-full max-w-sm ">
                <h1 className="mt-8 text-2xl font-bold text-[#141827] ">
                    Create a business account
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Get started with SellerFlow in a few steps.
                </p>

                <SingupForm />

                <p className="mt-6 text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link
                        href="/signin"
                        className="font-semibold text-[#5048E4] hover:underline"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </section>
    )
}