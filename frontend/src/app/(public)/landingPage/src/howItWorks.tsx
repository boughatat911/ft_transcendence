import Link from 'next/link';

const color = 'text-[#bec8d5] opacity-86 ' + 'text-[clamp(0.75rem,0.9vw,1.1rem)] ';

function step(str: string, n: number, title: string) {
    return (
        <div className="flex min-h-[clamp(17rem,20vw,26rem)] flex-col justify-between gap-8 rounded-xl bg-[#181e34] p-[clamp(1.5rem,2.5vw,3rem)]">
            <div className="flex h-[clamp(2.5rem,4vw,4.5rem)] w-[clamp(2.5rem,4vw,4.5rem)] items-center justify-center rounded-full bg-[#5048e4]">
                <span className="text-[clamp(0.9rem,1.2vw,1.5rem)] font-bold text-white">{n}</span>
            </div>

            <h3 className="text-[clamp(1.1rem,1.5vw,2rem)] font-bold text-white">{title}</h3>

            <p className="text-[clamp(0.9rem,1.05vw,1.3rem)] leading-relaxed text-white/80">{str}</p>
        </div>
    );
}

function HowItWorks() {
    return (
        <section id="howItworks" className={`w-full scroll-mt-24 bg-[#131725]`}>
            <div className="mx-auto flex w-full max-w-[2200px] flex-col items-center gap-[clamp(2rem,4vw,4rem)] px-5 py-[clamp(3rem,6vw,6rem)] sm:px-8 lg:px-16 2xl:px-24">
                {/* Title */}
                <div className="flex w-full flex-col items-center gap-5 text-center">
                    <span className="text-[clamp(0.75rem,0.9vw,1rem)] font-bold text-[#793deb]">HOW IT WORKS</span>

                    <h2 className="max-w-[1400px] text-[clamp(2rem,3.4vw,5rem)] font-bold leading-tight text-white">
                        From signup to first sale in an afternoon.
                    </h2>
                </div>

                {/* Steps */}
                <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:gap-8">
                    {step(
                        'Pick your business type and we set up sensible categories and caisse defaults.',
                        1,
                        'Create your business'
                    )}

                    {step(
                        'Import your product list and invite employees with the right roles.',
                        2,
                        'Add products & team'
                    )}

                    {step(
                        'Open the caisse. Stock, cash, and profit update in real time from the first sale.',
                        3,
                        'Start selling'
                    )}
                </div>

                {/* CTA */}
                <div className="flex w-full flex-col items-center gap-5 rounded-xl bg-gradient-to-r from-[#5546e5] to-[#763eeb] px-[clamp(1.5rem,4vw,5rem)] py-[clamp(2rem,3.5vw,4rem)]">
                    <h3 className="text-center text-[clamp(1.5rem,2.3vw,3rem)] font-bold text-white">
                        Every dirham accounted for.
                    </h3>

                    <p className="max-w-[1200px] text-center text-[clamp(0.9rem,1.1vw,1.4rem)] leading-relaxed text-white/80">
                        Join shop owners who stopped guessing and started running their business from real numbers.
                    </p>

                    <div className="mt-3 flex flex-col gap-4 sm:flex-row">
                        <Link
                            href="/signup"
                            className="rounded-lg bg-white px-[clamp(1.5rem,2vw,2.5rem)] py-[clamp(0.8rem,1vw,1.2rem)] text-[clamp(0.85rem,1vw,1.2rem)] font-bold text-[#5546e5] transition-transform duration-300 hover:scale-105"
                        >
                            Start free
                        </Link>

                        <Link
                            href="/contactus"
                            className="rounded-lg border border-white/80 px-[clamp(1.5rem,2vw,2.5rem)] py-[clamp(0.8rem,1vw,1.2rem)] text-[clamp(0.85rem,1vw,1.2rem)] font-bold text-white/95 transition-transform duration-300 hover:scale-105"
                        >
                            Talk to us
                        </Link>
                    </div>
                </div>

                {/* Footer */}
                <footer className="flex w-full flex-col items-center justify-between gap-5 border-t border-white/10 pt-6 sm:flex-row">
                    <span className="text-[clamp(0.85rem,1vw,1.2rem)] font-bold text-white/80">SellerFlow</span>

                    <div className="flex flex-wrap justify-center gap-5 sm:gap-8">
                        <a href="#Features" className={color}>
                            Features
                        </a>
                        <a href="#businessAi" className={color}>
                            AI Assistant
                        </a>
                        <a href="#howItworks" className={color}>
                            How it works
                        </a>
                        <Link href="/privacy" className={color}>
                            Privacy Policy
                        </Link>
                        <Link href="/terms" className={color}>
                            Terms of Service
                        </Link>
                    </div>

                    <span className="text-[clamp(0.85rem,1vw,1.2rem)] font-bold text-white/80">©2026 SellerFlow</span>
                </footer>
            </div>
        </section>
    );
}

export default HowItWorks;
