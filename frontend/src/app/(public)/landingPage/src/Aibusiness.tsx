'use client';

import { Check } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/i18n/TranslationContext';


function Done(value: string) {
    return (
        <div className="flex items-start gap-3">
            <Check className="mt-0.5 shrink-0" color="#1b8714" size={20} />
            <span className="text-[clamp(0.85rem,1vw,1.2rem)] text-white">{`"${value}"`}</span>
        </div>
    );
}

function elem(str: string, n: string, highlight = false) {
    return (
        <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-lg bg-[#252d49] p-[clamp(0.65rem,1vw,1.2rem)]">
            <div className="truncate text-[clamp(0.65rem,0.85vw,1rem)] text-white/60">{str}</div>

            <div className={`text-[clamp(0.8rem,1.1vw,1.4rem)] ${highlight ? 'text-[#3fd934]' : 'text-white'}`}>
                {n}
            </div>
        </div>
    );
}

type ChartProps = {
    height: number;
};

function Sharts({ height }: ChartProps) {
    const color =
        height >= 16
            ? 'bg-[#5048e4]'
            : height >= 12
                ? 'bg-[#7771E9]'
                : height >= 8
                    ? 'bg-[#9E9AF0]'
                    : height >= 4
                        ? 'bg-[#C5C2F6]'
                        : 'bg-[#E5E4FC]';

    return <div className={`w-[clamp(2rem,4vw,5rem)] rounded-md ${color}`} style={{ height: `${height * 5}px` }} />;
}

function Business() {
    const { t } = useTranslation();
    return (
        <section
            id="businessAi"
            className={`w-full scroll-mt-24 border-b border-white/15 bg-[#181e34]`}
        >
            <div className="mx-auto grid w-full max-w-[2200px] grid-cols-1 items-center gap-[clamp(3rem,6vw,8rem)] px-5 py-[clamp(5rem,10vh,10rem)] sm:px-8 lg:grid-cols-2 lg:px-16 2xl:px-24">
                {/* Text side */}
                <div className="flex w-full flex-col gap-[clamp(1.2rem,2vw,2.2rem)]">
                    <span className="text-[clamp(0.75rem,0.9vw,1rem)] font-bold text-[#5924df]">
                        {t('pub.aiEyebrow')}
                    </span>

                    <h2 className="text-[clamp(2rem,3vw,4.8rem)] font-bold leading-tight text-white/85">
                        {t('pub.aiHeading')}
                    </h2>

                    <p className="max-w-3xl text-[clamp(0.95rem,1.15vw,1.5rem)] leading-relaxed text-white/50">
                        {t('pub.aiDesc')}
                    </p>

                    <div className="flex flex-col gap-4">
                        {Done(t('pub.aiQ1'))}
                        {Done(t('pub.aiQ2'))}
                        {Done(t('pub.aiQ3'))}
                    </div>

                    <Link href="/signup" className="mt-2 flex h-[clamp(2.75rem,3.5vw,4rem)] w-fit min-w-[clamp(10rem,13vw,17rem)] items-center justify-center rounded-xl bg-[#5048e4] px-6 text-[clamp(0.85rem,1vw,1.2rem)] font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#6860ff] hover:shadow-lg hover:shadow-[#5048e4]/50">
                        {t('pub.tryAssistant')}
                    </Link>
                </div>

                {/* AI demo */}
                <div className="mx-auto flex w-full max-w-[950px] flex-col gap-5 rounded-2xl border border-white/10 bg-[#131725] p-[clamp(1rem,2vw,2.5rem)] shadow-2xl shadow-black/10">
                    {/* Question */}
                    <div className="flex justify-end">
                        <div className="max-w-[85%] rounded-xl bg-[#6860ff] px-[clamp(0.8rem,1.3vw,1.5rem)] py-[clamp(0.7rem,1vw,1.2rem)]">
                            <p className="text-[clamp(0.8rem,1vw,1.25rem)] leading-relaxed text-white">
                                {t('pub.aiDemoQuestion')}
                            </p>
                        </div>
                    </div>

                    {/* Answer */}
                    <div className="flex w-full flex-col gap-[clamp(1rem,1.5vw,1.8rem)] rounded-xl bg-[#181e34] p-[clamp(1rem,2vw,2.5rem)]">
                        {/* Verified */}
                        <div className="flex w-fit max-w-full flex-wrap items-center gap-2 rounded-full border border-[#1b8714] bg-[#3fd934]/10 px-3 py-2 text-[clamp(0.65rem,0.85vw,1rem)] text-[#3fd934]">
                            <Check size={18} />
                            {t('pub.basedOnVerified')}
                        </div>

                        {/* AI response */}
                        <p className="text-[clamp(0.9rem,1.15vw,1.4rem)] leading-relaxed text-white">
                            <span className="font-bold">{t('pub.aiDemoProduct')}</span> {t('pub.aiDemoAnswerSuffix')}
                        </p>

                        {/* Metrics */}
                        <div className="flex w-full gap-2 sm:gap-4">
                            {elem(t('pub.metricRevenue'), '8,600')}
                            {elem(t('pub.metricCost'), '4,350')}
                            {elem(t('pub.metricProfit'), '4,250', true)}
                            {elem(t('pub.metricUnits'), '86')}
                        </div>

                        {/* Chart */}
                        <div className="flex h-[clamp(9rem,16vw,20rem)] w-full items-end justify-center gap-[clamp(0.6rem,2vw,2rem)] border-b border-white/5 pb-3">
                            <Sharts height={20} />
                            <Sharts height={15} />
                            <Sharts height={10} />
                            <Sharts height={8} />
                            <Sharts height={3} />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Business;
