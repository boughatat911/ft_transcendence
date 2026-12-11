'use client';

import Logo from '@/components/logo/logo';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslation } from '@/i18n/TranslationContext';
import LanguageSwitcher from '@/components/shared/LanguageSwitcher';

export default function NavBar() {
    const { t } = useTranslation();
    return (
        <header className="fixed top-0 z-50 h-[clamp(3.75rem,5vw,5.5rem)] w-full">
            <nav className="flex h-full w-full items-center justify-between gap-4 border-b border-[#d2bce6]/15 bg-[#131725]/80 px-[clamp(1rem,3vw,4rem)] backdrop-blur-md overflow-hidden">
                {/* Logo */}
                <div
                    className={` flex shrink-3 items-center gap-2 text-[clamp(0.95rem,1.15vw,1.5rem)] font-bold text-white`}
                >
                    <div className="relative flex h-14 w-14 items-center justify-center ">
                        <Image
                            src="/SellerFlow_A_bag_icon.png"
                            alt="SellerFlow"
                            fill
                            sizes="56px"
                            className="z-10 object-contain"
                        />
                    </div>
                </div>

                {/* Navigation */}
                <div className="hidden items-center gap-[clamp(1.5rem,3vw,3.5rem)] md:flex">
                    {[
                        [t('nav.features'), '#Features'],
                        [t('nav.aiAssistant'), '#businessAi'],
                        [t('nav.howItWorks'), '#howItworks']
                    ].map(([name, href]) => (
                        <a
                            key={name}
                            href={href}
                            className={` text-[clamp(0.8rem,0.95vw,1.15rem)] font-normal text-[#bec8d5]/85 transition-colors hover:text-white`}
                        >
                            {name}
                        </a>
                    ))}
                </div>

                {/* Buttons */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <span className="[&>label]:text-[#bec8d5] [&>select]:bg-transparent [&>select]:border-white/20 [&>select]:text-white [&>select]:bg-[#131825]">
                        <LanguageSwitcher compact />
                    </span>
                    <Link
                        href="/signin"
                        className="flex h-[clamp(2.25rem,3vw,3.5rem)] items-center justify-center rounded-lg border border-indigo-500 bg-[#131825] px-[clamp(0.8rem,1.3vw,1.5rem)] text-[clamp(0.8rem,0.95vw,1.15rem)] font-semibold text-white transition-colors hover:bg-[#181e34] hover:text-[#4c45d7]"
                    >
                        {t('nav.login')}
                    </Link>

                    <Link
                        href="/signup"
                        className="flex h-[clamp(2.25rem,3vw,3.5rem)] items-center justify-center rounded-lg bg-[#5048e4] px-[clamp(0.8rem,1.3vw,1.5rem)] text-[clamp(0.8rem,0.95vw,1.15rem)] font-semibold text-white shadow-lg shadow-[#5048e4]/30 transition-all hover:bg-[#6860ff]"
                    >
                        {t('pub.startFree')}
                    </Link>
                </div>
            </nav>
        </header>
    );
}
