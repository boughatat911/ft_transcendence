import { Inter } from 'next/font/google';
import { Archive, Globe, Users, TrendingUp, CreditCard, Server } from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

const features = [
    {
        title: 'Fast, reliable caisse',
        description:
            'Open a session, ring up sales with discounts and refunds, and close the day with a report that shows any cash difference.',
        icon: CreditCard,
        iconColor: '#793deb',
        iconBg: 'bg-[#793deb]/15'
    },
    {
        title: 'Inventory that updates itself',
        description: 'Every sale lowers stock automatically. Set minimums and get low-stock alerts before you run out.',
        icon: Archive,
        iconColor: '#FF8C00',
        iconBg: 'bg-[#FF8C00]/15'
    },
    {
        title: 'Profit you can trust',
        description: 'Revenue, product cost, expenses, and margin   calculated from real transactions, not estimates.',
        icon: TrendingUp,
        iconColor: '#1cab1c',
        iconBg: 'bg-[#1cab1c]/15'
    },
    {
        title: 'Team roles & permissions',
        description:
            'Invite cashiers, managers, and accountants. Each sees only what they should   and you see who sold what.',
        icon: Users,
        iconColor: '#800080',
        iconBg: 'bg-[#800080]/20'
    },
    {
        title: 'Purchases & expenses',
        description: 'Track suppliers, payments due, and every dirham spent, categorized and compared against sales.',
        icon: Server,
        iconColor: '#8B0000',
        iconBg: 'bg-[#8B0000]/15'
    },
    {
        title: 'Spanish, French or English',
        description: 'Switch language anytime. Spanish, French, and English are supported.',
        icon: Globe,
        iconColor: '#0c0cc6',
        iconBg: 'bg-[#00008B]/20'
    }
];

function Features() {
    return (
        <section id="Features" className={`${inter.className} w-full scroll-mt-24 bg-[#131725]`}>
            <div className="mx-auto flex w-full max-w-[2200px] flex-col items-center px-5 py-[clamp(3.5rem,6vw,6.5rem)] sm:px-8 lg:px-16 2xl:px-24">
                {/* Heading */}
                <div className="flex w-full flex-col items-center gap-[clamp(1rem,1.5vw,1.75rem)] text-center">
                    <span className="text-[clamp(0.75rem,0.9vw,1rem)] font-bold text-[#793deb]">
                        EVERYTHING IN ONE PLACE
                    </span>

                    <h2 className="max-w-[1500px] text-[clamp(2rem,3.4vw,5rem)] font-bold leading-tight text-white">
                        Stop juggling notebooks, spreadsheets, and WhatsApp.
                    </h2>

                    <p className="max-w-[clamp(40rem,65vw,90rem)] text-[clamp(0.95rem,1.15vw,1.5rem)] leading-relaxed text-white/60">
                        Every part of your daily business, connected so stock, cash, and profit always agree.
                    </p>
                </div>

                {/* Feature Cards */}
                <div className="mt-[clamp(2.5rem,4vw,5rem)] grid w-full grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:gap-8">
                    {features.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.title}
                                className="flex min-h-[clamp(15rem,19vw,24rem)] flex-col gap-[clamp(1rem,1.8vw,2rem)] rounded-xl border border-white/[0.025] bg-[#181e34] p-[clamp(1.25rem,2vw,2.5rem)] transition-all duration-300 hover:-translate-y-1 hover:border-[#5048e4]/30 hover:shadow-xl hover:shadow-[#5048e4]/5"
                            >
                                {/* Icon */}
                                <div
                                    className={`flex h-[clamp(2.75rem,4vw,4.5rem)] w-[clamp(2.75rem,4vw,4.5rem)] items-center justify-center rounded-lg ${item.iconBg}`}
                                >
                                    <Icon size={32} color={item.iconColor} strokeWidth={1.8} />
                                </div>

                                {/* Title */}
                                <h3 className="text-[clamp(1rem,1.3vw,1.65rem)] font-bold text-white">{item.title}</h3>

                                {/* Description */}
                                <p className="text-[clamp(0.875rem,1.05vw,1.3rem)] leading-[1.8] text-white/80">
                                    {item.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default Features;
