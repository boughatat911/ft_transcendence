import { Inter } from "next/font/google";

const inter = Inter({
    subsets:["latin"],
});

function step(str : string, n : number, title : string) {
    return (
        <div className="bg-[#181e34] flex flex-col min-h-40 h-fit w-full md:w-90 p-4 pl-5 justify-around rounded-md">
            <div className="rounded-full bg-[#5048e4] w-8 h-8 flex items-center justify-center">
                <div className="text-white text-sm font-bold">
                    {n}
                </div>
            </div>
            <div className="">
                <span className="text-white font-bold">
                    {title}
                </span>
            </div>
            <div className="text-white text-sm ">
                {str}
            </div>
        </div>
    )
}

const color = "text-[#bec8d5] font-normal text-xs opacity-86 " + inter.className;


function HowItWorks() {
    return (
        <section id="howItworks" className={"min-h-screen flex justify-center bg-[#131725] " + inter.style}>
            <div className="mt-10 flex flex-col gap-4 w-full items-center p-6 gap-20">
                <div className="flex flex-col items-center gap-3">
                    <div>
                        <span className="text-[#793deb] font-bold text-xs">
                            HOW IT WORKS
                        </span>
                    </div>
                    <div className="max-w-130 text-center">
                        <span className="font-bold text-white text-4xl">
                            From signup to first sale in an afternoon.
                        </span>
                    </div>
                </div>
                <div className="flex flex-col w-full md:w-2/3 justify-around md:flex-row items-center gap-10">
                    {step("Pick your business type and we set up sensible categories and caisse defaults.", 1, "Create your business")}
                    {step("Import your product list and invite employees with the right roles.", 2, "Add products & team")}
                    {step("Open the caisse. Stock, cash, and profit update in real time from the first sale.", 3, "Start selling")}
                </div>
                <div className="w-full md:w-2/3 bg-gradient-to-r from-[#5546e5] to-[#763eeb] rounded-md flex flex-col items-center md:p-15 p-8 gap-7">
                    <div className="flex justify-center">
                        <span className="md:text-2xl text-lg text-white font-bold">
                            Every dirham accounted for.
                        </span>
                    </div>
                    <div className="text-center flex justify-center">
                        <span className="text-[#fff]/80 text-sm md:text-md opacity/80 max-w-140">
                            Join shop owners who stopped guessing and started running their business from real numbers.
                        </span>
                    </div>
                    <div className="flex flex-row md:gap-10 gap-5">
                        <button className="text-[#5546e5] md:font-bold text-sm bg-white rounded-md font-medium md:p-6 md:pt-2 md:pb-2 p-4 pt-1 pb-1 hover:cursor-pointer hover:scale-[1.1] transition ease-out duration-450"> 
                            start free
                        </button>
                        <button className="text-[#fff]/95 text-sm md:font-bold md:p-6 md:pt-2 md:pb-2 p-4 pt-1 pb-1 border border-[#fff]/80 rounded-md hover:cursor-pointer hover:scale-[1.1] transition ease-out duration-450"> 
                            talk to us
                        </button>
                    </div>
                </div>
                <div className="w-full md:w-2/3  flex justify-between items-center">
                    <div className="font-medium text-sm  md:font-bold text-white opacity-80">
                        <span>
                            SellerFlow
                        </span>
                    </div>
                    <div className="opacity-0 md:opacity-100 flex md:w-1/4 justify-around ">
                        <a href="#Features" className={color}>Features</a>
                        <a href="#businessAi" className={color}>AI Assistant</a>
                        <a href="#howItworks" className={color}>How it works</a>
                    </div>
                    <div className="font-medium text-sm  md:font-bold text-white opacity-80">
                        ©2026 SellerFlow
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HowItWorks;