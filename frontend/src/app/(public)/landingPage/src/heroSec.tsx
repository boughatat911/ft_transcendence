'use client';

import Link from "next/link";
import { useTranslation } from '@/i18n/TranslationContext';

const title = 'font-bold leading-[1.08] tracking-tight ' + 'text-[clamp(2.5rem,5vw,6.5rem)]';

const description =
    'text-[#bec8d5] opacity-86 text-center ' +
    'text-[clamp(0.95rem,1.15vw,1.5rem)] leading-relaxed ' +
    'max-w-[clamp(36rem,65vw,85rem)]';

const buttons =
    'flex h-[clamp(2.75rem,3.5vw,4rem)] items-center justify-center ' +
    'rounded-xl text-white font-semibold ' +
    'text-[clamp(0.85rem,0.95vw,1.15rem)] ' +
    'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ' +
    'hover:shadow-[#5048e4]/50 hover:opacity-100';

const product = 'whitespace-nowrap text-[#fff]/60 ' + 'text-[clamp(0.75rem,0.95vw,1.2rem)]';

function HeroSec() {
    const { t } = useTranslation();
    return (
        <section
            id="heroSec"
            className="relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-[radial-gradient(circle_at_50%_-70%,#201c3e_45%,#131725_60%)]"
        >
            <div className="mx-auto flex w-full flex-1 flex-col items-center justify-center px-5 pt-24 pb-10 sm:px-8 lg:px-12 2xl:px-20">
                {/* Main title */}
                <div className="flex w-full flex-col items-center gap-4 text-center 2xl:gap-6">
                    <h1 className={`${title} text-[#f1f5f9]`}>{t('pub.heroTitle1')}</h1>

                    <h1
                        className={`${title} bg-gradient-to-r from-[#5546e5] to-[#763eeb] bg-clip-text text-transparent`}
                    >
                        {t('pub.heroTitle2')}
                    </h1>

                    <p className={description}>
                        {t('pub.heroDesc')}
                    </p>
                </div>

                {/* Buttons */}
                <div className="mt-8 flex w-full max-w-[clamp(18rem,30vw,34rem)] items-center gap-4 2xl:mt-12">
                    <Link
                        href='/signup'
                        className={`${buttons} flex-1 bg-[#5048e4]`}>
                        {t('pub.startNow')}
                    </Link>
                    <a href="#howItworks" className={`${buttons} flex-1 border border-indigo-500 hover:text-[#5048e4]`}>
                        {t('nav.howItWorks')}
                    </a>
                </div>

                {/* Preview space */}
                <div className="min-h-[clamp(5rem,12vh,12rem)] w-full" />
            </div>

            {/* Business categories */}
            <div className="w-full border-y border-[#d2bce6]/15 bg-[#181e34]">
                <div className="mx-auto flex w-full max-w-[2200px] flex-wrap items-center justify-center gap-x-8 gap-y-5 px-5 py-[clamp(1rem,2vw,2.5rem)] sm:px-8 lg:justify-between lg:px-16 2xl:px-24">
                    {[
                        t('pub.catCosmetics'),
                        t('pub.catClothing'),
                        t('pub.catElectronics'),
                        t('pub.catMiniMarkets'),
                        t('pub.catInstagramSellers'),
                        t('pub.catServiceBusinesses')
                    ].map((item) => (
                        <span key={item} className={product}>
                            {item}
                        </span>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default HeroSec;
