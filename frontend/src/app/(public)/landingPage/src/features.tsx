import { Inter } from "next/font/google";

const text = "Everything in one place";

// import { Archive , Globe, Users, TrendingUp, CreditCard , Server} from "@deemlol/next-icons"

import {
  Archive,
  Globe,
  Users,
  TrendingUp,
  CreditCard,
  Server
} from "lucide-react";

const itr = Inter({
    subsets :["latin"],
});


const CreditCardClass = ["bg-[#793deb]/15", "bg-[#FF8C00]/15", "bg-[#1cab1c]/15", "bg-[#800080]/20", "bg-[#8B0000]/15", "bg-[#00008B]/20"];

function feature(text : string, whichone : string, index : number) {
    
    const css = "w-8 h-8  flex justify-center items-center rounded-sm " + CreditCardClass[index]
    return (
        <div className="bg-[#181e34] h-fit min-h-45 rounded-lg p-4 flex flex-col md:gap-1 gap-2 h-fit">
            <div className="icon h-1/4">
                <div className={css} >
                    {index == 0 && <CreditCard size={20} color="#793deb" />}
                    {index == 1 && <Archive size={20} color="#FF8C00" />}
                    {index == 2 && <TrendingUp size={20} color="#1cab1c" />}
                    {index == 3 && <Users size={20} color="#800080" />}
                    {index == 4 && <Server size={20} color="#8B0000" />}
                    {index == 5 && <Globe size={20} color="#0c0cc6" />}
                </div>
            </div>
            <div className="h-1/5 text-sm font-bold text-[#fff]">
                {whichone}
            </div>
            <div className="text-xs lg:text-sm font-normal text-[#fff]/90 h-2/3 text-white text-left">
                {text}
            </div>
        </div>
    );
}

function Features() {
    return (
        <section id="Features" className={itr.className + "min-h-screen bg-[#131725] flex"}>
            <div className="flex-1 h-fit flex flex-col items-center mt-9  border-b border-b-[#d2bce6]/15">
                <div className="title h-1/3 flex flex-col items-center gap-2">
                    <div className="h-1/5 flex items-end">
                        <span className="text-[#793deb] flex justify-center font-bold text-xs">
                            {text.toUpperCase()}
                        </span>
                    </div>
                    <div className="title2 h-4/5 w-full flex flex-col  items-center gap-2 md:gap-4">
                        <div className="felx items-center text-white md:text-5xl text-2xl font-bold max-w-xs md:max-w-3xl text-center">
                            Stop juggling notebooks, spreadsheets, and WhatsApp.
                        </div>
                        <div className="sideshit flex max-w-100 text-center text-white opacity-60 text-sm md:text-base md:max-w-200">
                            Every part of your daily business, connected — so stock, cash, and profit always agree.
                        </div>
                    </div>
                </div>
                <div className="lg:h-3/4 h-fit md:w-2/3 w-1/1 flex justify-center items-center p-2 mb-9">
                    <div className="h-3/4 md:w-4/5 grid grid-cols-2 md:grid-cols-3 gap-2 ">
                        {feature("Open a session, ring up sales with discounts and refunds, and close the day with a report that shows any cash difference.", "Fast, reliable caisse", 0)}
                        {feature("Every sale lowers stock automatically. Set minimums and get low-stock alerts before you run out.", "Inventory that updates itself", 1)}
                        {feature("Revenue, product cost, expenses, and margin — calculated from real transactions, not estimates.", "Profit you can trust", 2)}
                        {feature("Invite cashiers, managers, and accountants. Each sees only what they should — and you see who sold what.", "Team roles & permissions", 3)}
                        {feature("Track suppliers, payments due, and every dirham spent, categorized and compared against sales.", "Purchases & expenses", 4)}
                        {feature("Switch language anytime. Arabic gets a true right-to-left layout, not a mirrored afterthought.", "Spanish, French or English", 5)}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Features;