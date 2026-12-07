import Link from 'next/link';
import Image from "next/image";

import { LogoProps } from '@/types/logo'

export default function Logo({
    collapsed,
    theme = "dark",
    href,
    className = "",
}: LogoProps) {
    const isLight = theme === "light";

    return (
        <div
            className={`flex items-center justify-center ${collapsed ? "h-[120px]" : "p-4"
                } ${className}`}
        >
            <Link href={href ?? (isLight ? "/dashboard" : "/landingPage")}>
                {!collapsed ? (
                    <Image
                        src={
                            isLight
                                ? "/SellerFlow_logo_A_light.png"
                                : "/SellerFlow_logo_A_dark.png"
                        }
                        alt="SellerFlow"
                        width={220}
                        height={56}
                        priority
                        className="h-14 w-[220px] object-contain"
                    />
                ) : (
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-md border-b-2 border-[#5048E4] bg-[#f0eeff]">
                        <Image
                            src="/SellerFlow_A_bag_icon.png"
                            alt="SellerFlow"
                            fill
                            sizes="56px"
                            className="z-10 object-contain"
                        />
                    </div>
                )}
            </Link>
        </div>
    );
}