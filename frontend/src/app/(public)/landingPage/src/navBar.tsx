import { Inter } from "next/font/google";
import Link from "next/link"

const inter = Inter({
    subsets: ["latin"],
});

const color = "text-[#bec8d5] font-normal text-sm opacity-86 " + inter.className;

export default function NavBar() {

    return (
        <div className="h-14 w-full fixed top-0 z-10">
            <nav className="flex h-full w-full items-center justify-between gap-3 bg-[#131725]/80 px-4 md:gap-6 lg:px-8 backdrop-blur-sm border-b border-b-[#d2bce6]/15">
                <div className="flex min-w-0 items-center gap-4 lg:gap-8 ">
                    <div className="flex shrink-0 items-center justify-center gap-2 font-bold text-white">
                        <div className="logo"></div>
                        SellerFlow
                    </div>
                    <div className="hidden items-center justify-center gap-4 lg:flex xl:gap-10">
                        <a href="#Features" className={color}>Features</a>
                        <a href="#businessAi" className={color}>AI Assistant</a>
                        <a href="#howItworks" className={color}>How it works</a>
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">

                    <Link href={"./../../signin"} className="h-10 rounded-lg border border-indigo-500 bg-[#131825] px-3 text-sm md:font-bold text-white hover:cursor-pointer hover:bg-[#181e34] hover:text-[#4c45d7] md:px-4 font-semibold">
                        Log In
                    </Link>
                    <Link href="./../../signup" className="h-10 rounded-lg bg-[#5048e4] px-3 text-sm md:font-bold text-white shadow-lg shadow-[#5048e4]/50 hover:cursor-pointer md:px-4 font-semibold">
                        Start Free
                    </Link>
                </div>
            </nav>
        </div>
    );

}