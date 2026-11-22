import { Inter } from "next/font/google";

const itr = Inter({
    subsets :["latin"],
});

const purpleclass = "md:text-5xl text-2xl font-bold max-w-xs md:max-w-2xl " + itr + " bg-gradient-to-r from-[#5546e5] to-[#763eeb] bg-clip-text text-transparent";
const purplclass = "md:text-5xl text-2xl font-bold max-w-xs md:max-w-2xl " + itr + " text-[#f1f5f9]";
const color = "text-[#bec8d5] flex items-center text-x1 md:text-xl max-w-xs text-center md:max-w-3xl opacity-86  " + itr.className;
const buttons = "font-semibold opacity-70 text-xs md:text-sm md:h-12 h-9  rounded-lg text-white hover:-translate-y-[0.9] hover:cursor-pointer hover:shadow-lg hover:shadow-[#5048e4]/50 hover:opacity-90 hover:scale-[1.09] transition ease-out duration-450";
const product = "text-xs max-w-13 md:max-w-35 md:text-sm text-[#fff]/60";

function HeroSec() {
    return (
        <section id="heroSec" className="flex min-h-screen h-[800] w-full bg-[radial-gradient(circle_at_50%_-70%,#201c3e_45%,#131725_60%)]">
            <div className="flex flex-1 flex-col justify-center items-center gap-10">
                <div className="title flex flex-col items-center gap-4">
                    <span className={purplclass}>
                        Run Your Whole Shop from
                    </span>
                    <span className={purpleclass}>
                        one dashboard.
                    </span>
                    <span className={color}>
                        Sales, caisse, inventory, employees, and expenses in one place — with an AI assistant that explains your profit using numbers it never makes up.
                    </span>
                </div>
                <div className="buttons flex w-[280] items-center justify-between">
                    <div>
                        <button className={buttons + " bg-[#5048e4] w-30"}>
                          Start Now
                        </button>
                    </div>
                    <div>
                        <button className={buttons +  " border border-indigo-500 w-35 hover:text-[#5048e4]"}>
                            How it works
                        </button>
                    </div>
                </div>
                <div className="w-full h-80">

                </div>
                <div className="w-full footer flex justify-center w-3xs bg-[#181e34] border-t border-b border-t-[0.1] border-[#d2bce6]/15 h-13 absolute bottom-[0]">
                    <div className="w-1/1 md:w-2/3 h-full flex  items-center justify-around">
                        <div className={product}>Cosmetics</div>
                        <div className={product}>Clothing</div>
                        <div className={product}>Electronics</div>
                        <div className={product}>Mini-markets</div>
                        <div className={product}>Instagram sellers</div>
                        <div className={product}>Service businesses</div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HeroSec;
