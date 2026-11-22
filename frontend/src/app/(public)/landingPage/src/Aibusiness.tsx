import { Inter } from "next/font/google";
import { Check } from "lucide-react";

const itr = Inter({
    subsets: ["latin"],
});

function Done(value: string) {
    return (
        <div className="flex gap-2 items-center">
            <div className="">
                <Check color="#1b8714" size={19} />
            </div>
            <div className="text-[#fff] text-sm">
                {"\"" + value + "\""}
            </div>
        </div>
    );
}

function elem(str: string, n: string) {
    let sty = "text-sm";
    if (str == "profit")
        sty += " text-[#3fd934]";
    else
        sty += " text-white";
    return (
        <div className="md:w-23 w-18 h-13 flex flex-col items-start bg-[#252d49] rounded-md p-2 gap-[2.5]">
            <div className="text-white opacity-60 text-xs">
                {str}
            </div>
            <div className={sty}>
                {n}
            </div>
        </div>
    );
}

type ChartProps = {
    height: number;
};

function Sharts({ height }: ChartProps) {
    const percent = Math.max(0, Math.min((height / 20) * 100, 100));

    const color =
        percent >= 80 ? "bg-[#5048e4]" :
            percent >= 60 ? "bg-[#7771E9]" :
                percent >= 40 ? "bg-[#9E9AF0]" :
                    percent >= 20 ? "bg-[#C5C2F6]" :
                        "bg-[#E5E4FC]";

    return (
        <div
            className={`w-[72px] rounded-md ${color}`}
            style={{ height: `${height * 4}px` }}
        />
    );
}

function Business() {
    const variable = "AI Business Assistant";
    return (
        <section id="businessAi" className="md:h-150 flex items-center bg-[#181e34] border-b border-b-[#fff]/15">
            <div className={itr.className + " h-200 md:h-2/3 w-full flex justify-center items-center flex-col md:flex-row "}>
                <div className=" md:w-1/4 m-6 flex flex-col items-center ">
                    <div className="flex flex-col gap-4">
                        <div className="title font-bold text-xs text-[#5924df]">
                            {variable.toUpperCase()}
                        </div>
                        <div className="max-w-80">
                            <span className="text-2xl font-bold text-[#fff]/80">
                                Ask your business a question. Get a straight answer.
                            </span>
                        </div>
                        <div className="max-w-120">
                            <span className="text-sm  text-[#fff]/50">
                                Our backend calculates the numbers from your database. The AI only explains them — so a wrong figure can never slip in.
                            </span>
                        </div>
                        <div className="flex flex-col gap-2 mt-2">
                            {Done("What was my most profitable product?")}
                            {Done("Why did my profit decrease this month?")}
                            {Done("What should I restock?")}
                        </div>
                        <div className="mt-3">
                            <button className="min-w-40 bg-[#5048e4] font-semibold opacity-70 text-xs md:text-sm  h-9  rounded-lg text-white hover:-translate-y-[0.9] hover:cursor-pointer hover:shadow-lg hover:shadow-[#5048e4]/50 hover:bg-[#6860ff] hover:text-[#fff]/100 hover:opacity-90 hover:scale-[1.09] transition ease-out duration-450">
                                try the assistant
                            </button>
                        </div>
                    </div>
                </div>
                <div className="md:w-120 w-100 h-80 bg-[#131725] rounded-xl border border-[#fff]/10 flex flex-col items-center">
                    <div className="md:w-110 h-full m-3 mt-3 flex flex-col gap-3">
                        <div className="flex bg-[#6860ff] rounded-tr-xl rounded-bl-xl rounded-tl-xl rounded-br-xs place-self-end">
                            <span className="text-sm m-2 text-white ">
                                Which product generated the most profit this month?
                            </span>
                        </div>
                        <div className="bg-[#181e34] md:w-110 h-full w-90 place-self-start rounded-br-xl rounded-tl-xl rounded-bl-xs rounded-tr-xl gap-3">
                            <div className="flex  justify-items-start flex-col gap-2">
                                <div className="text-xs w-fit m-2  text-white bg-[#3fd934]/10 text-[#3fd934] flex gap-1 items-center p-1 pl-2 pr-2  border border-[#1b8714] rounded-xl">
                                    <Check size={14} color="#3fd934" />
                                    <span className="text-[#3fd934]">
                                        Based on verified business data
                                    </span>
                                </div>
                                <div className="ml-3">
                                    <span className="text-sm text-white">
                                        <span className="font-bold ">Argan Oil</span> generated the highest profit this month.
                                    </span>
                                </div>
                                <div className="flex h-fit  w-full justify-around">
                                    {elem("Revenue", "8,600")}
                                    {elem("cost", "4,350")}
                                    {elem("profit", "4,250")}
                                    {elem("units", "86")}
                                </div>
                                <div className="flex h-23 pl-2 pr-2 md:p-0 w-full md:gap-3 gap-2 items-end justify-center">
                                    <Sharts height={20} />
                                    <Sharts height={15} />
                                    <Sharts height={10} />
                                    <Sharts height={8} />
                                    <Sharts height={3} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Business;