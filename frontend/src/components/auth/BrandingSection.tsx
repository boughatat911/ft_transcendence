import StatsCards from "./StatsCard";


export default function BrandingSection() {
    return (
        <aside className="auth-right">
            <div className="auth-bg-blob auth-bg-blob-1" />
            <div className="auth-bg-blob auth-bg-blob-2" />
            <div className="auth-hero-content">
                <h2>Every dirham accounted for.</h2>

                <p>
                    SellerFlow keeps your caisse, stock, nd profit
                    in on place, with numbers calculated form
                    real transaction, never estimates.
                </p>
                <StatsCards />
            </div>
        </aside>
    )
}