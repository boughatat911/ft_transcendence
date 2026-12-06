import { ShoppingBag } from "lucide-react";
import Link from 'next/link';



export default function Logo({ collapsed, theme }: { collapsed: boolean, theme?: "light" | "dark" }) {
    return (
        <div className={!collapsed ? "flex justify-center items-center p-4" : "flex justify-center items-center h-30"} >
            <Link rel="stylesheet" href={theme === "light" ? "/dashboard" : "/landingPage"} >
                <img src={theme === "light" ? "/SellerFlow_logo_A_light.png" : "/SellerFlow_logo_A_dark.png"} alt="Logo" className={collapsed ? 'hidden' : theme === 'dark' ? 'w-55 h-14' : 'w-55 h-14'} />
                <div className={collapsed ? 'relative w-14 h-17 flex items-center justify-center ' : 'hidden'}>
                    <div className="w-15 h-14 bg-[#f0eeff] border-b-2 border-[#5048E4] rounded-md"></div>
                    <img
                        src="/SellerFlow_A_bag_icon.png"
                        alt="Logo"
                        className="absolute inset-0 w-[1/3] h-full object-contain z-10"
                    />
                </div>
            </Link>
        </div>
    );
}