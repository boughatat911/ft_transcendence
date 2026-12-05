import Link from "next/link";
import BrandLogo from "./BrandLogo";
import LoginForm from "./LoginForm";
import Logo from "../logo/logo";


export default function LoginSection() {

    return (
        <section className="auth-left">
            <div className="absolute top-0 left-0 w-fit ">
                <Logo collapsed={false} theme="light" />
            </div>
            <div className="auth-card">
                <div className="auth-header">
                    <h1>welcome back</h1>
                    <p>sign in to manage your business.</p>
                </div>

                <LoginForm />

                <div className="auth-footer">
                    <span>New to SellerFlow </span>

                    <Link
                        href="/signup"
                        className="auth-footer-link"
                    >
                        Create a business account
                    </Link>
                </div>
            </div>
        </section>
    );
}