import Link from "next/link";
import BrandLogo from "./BrandLogo";
import LoginForm from "./LoginForm";


export default function LoginSection () {

    return (
        <section className="auth-left">
            <div className="auth-card">
                <BrandLogo />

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