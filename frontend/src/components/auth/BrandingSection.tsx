import StatsCards from "./StatsCard";


// export default function BrandingSection() {
    
    // import StatsCards from "../StatsCard";

export default function BrandingSection() {
    return (
        <aside className="relative hidden min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] px-10 text-white lg:flex">

            {/* Background circles */}
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10" />

            <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-white/10" />

            {/* Branding content */}
            <div className="relative z-10 w-full max-w-sm">
                <h2 className="text-2xl font-bold">
                    Every dirham accounted for.
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-white/80">
                    SellerFlow keeps your caisse, stock, and profit
                    in one place — with numbers calculated from real
                    transactions, never estimates.
                </p>

                <StatsCards />
            </div>
        </aside>
    );
}
    
    
    
    
    
    
    
    // return (
    //     <aside className="auth-right">
    //         <div className="auth-bg-blob auth-bg-blob-1" />
    //         <div className="auth-bg-blob auth-bg-blob-2" />
    //         <div className="auth-hero-content">
    //             <h2>Every dirham accounted for.</h2>

    //             <p>
    //                 SellerFlow keeps your caisse, stock, nd profit
    //                 in on place, with numbers calculated form
    //                 real transaction, never estimates.
    //             </p>
    //             <StatsCards />
    //         </div>
    //     </aside>
    // )
// }