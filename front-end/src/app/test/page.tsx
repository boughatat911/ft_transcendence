"use client";
import { BookOpen, Wallet, Sparkles, MessageSquare } from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import GuideCard from "@/components/help/GuideCard";
// import StatisticCard from "@/components/sales/StatisticCard";
// import Switch from "@/components/ui/Switch";

// const iconClass = "h-[18px] w-[18px]";

// const guides = [
//   {
//     title: "Total Sales",
//     text: "1,284 orders",
//     tone: "indigo" as const,
//     icon: <BookOpen className={iconClass} />,
//     number: 62400,
//     cion: "MAD",
//     stats: "9.1%",
//   },
//   {
//     title: "Paid Orders",
//     text: "92.8% of all orders",
//     tone: "emerald" as const,
//     icon: <Wallet className={iconClass} />,
//     number: 1192,
//   },
//   {
//     title: "Unpaid Orders",
//     text: "8,940 MAD outstanding",
//     tone: "violet" as const,
//     icon: <Sparkles className={iconClass} />,
//     number: 67,
//   },

//   {
//     title: "Refunded",
//     text: "2,110 MAD returned",
//     tone: "violet" as const,
//     icon: <Sparkles className={iconClass} />,
//     number: 25,
//   },
// ];

// export default function test() {
//   return (
//     <div>
//       <PageHead
//         title="Test"
//         subtitle="Track every transaction, payment, and refund."
//       >
//         <button></button>
//         <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-card hover:bg-slate-100">
//           Export
//         </button>
//         <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700">
//           New sale
//         </button>
//       </PageHead>

//       <GuideCard title="fieska"
//                  text="as i told you"
//                  tone={`violet`}
//                  icon={<Sparkles className={"h-[18px] w-[18px]"} />} ></GuideCard>

//         <Switch
//         label="Right-to-left layout"
//         checked={true}
//         onChange={(v) => console.log("Switch value:", v)}
//         />
//       {/* <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-4">
//         {guides.map((g) => (
//           <StatisticCard key={g.title} {...g} />
//         ))}
//       </div> */}

//       {/* <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
//         <div className="px-5 py-11 text-center">
//         </div>
//       </div> */}
//     </div>
//   );
// }


import { useState } from "react";
import Switch from "@/components/ui/Switch";
import StatisticCard from "@/components/sales/StatisticCard";

import RubberSegment from '@/components/ExternelTools/RubberSegmentComponent/RubberSegment';
import { Search } from "lucide-react";


const opt = [
    { value: "tbib", label: "DR.TBIB" },
    { value: "clothing", label: "L7wayej" },
    { value: "electronics", label: "PICIYAT" },
  ];

export default function TestSwitch() {
  const [isRTL, setIsRTL] = useState(false);

  return (
    <div>
        <PageHead
            title="Test"
            subtitle="sjdhfdskj fhdskfshdf ksjhfdskjhf ds khfdskf jhds."
        >
            <button></button>
            <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-card hover:bg-slate-100">
                Export
            </button>
            <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700">
                New sale
            </button>
        </PageHead>
        <Switch
            label="Right-to-left layout"
            checked={isRTL}
            onChange={(checked) => setIsRTL(checked)}
        />
        <p>RTL mode: {isRTL ? "Enabled" : "Disabled"}</p>

        {/* Guid Card inside help & support */}
        <GuideCard  key={1}
                    title={"Fieska Title Test"} 
                    text={"What it can answer, and where its numbers"}
                    tone={"violet"}
                    icon={<Sparkles className={"h-[18px] w-[18px]"} />}
                    />
        <StatisticCard  title="Fieska Title Test" 
                        text="What it can answer, and where its numbers"
                        tone="red"
                        icon={<Sparkles className={"h-[18px] w-[18px]"} />}

                        number={123456}
                        cion="DH"
                        stats="9.1%"
                        />
        <div className="flex">
            <div className="relative max-w-[380px] flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                    type="text"
                    placeholder="Search products, orders, employees…"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-[13px] outline-none placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white"
                />
                </div>
                <RubberSegment
                    defaultValue="Week"
                    items={['All', 'Paid', 'Pending', 'Refunded', 'Cancelled']}
                    onChange={() => console.log('sad')}
                    trackColor="#f2f2f2"// or none find correct color
                    thumbColor="#ffffff"
                    textColor="#64748b"
                    activeTextColor="#4338ca"
                    size="md"
                    radius={9}
                    inset={2}
                    equalSlots
                    stretch={50}
                    squash={3.5}
                    speed={0.75}
                    glide={50}
                    draggable={false}
                    preset="sizes"
                    disabled={false}
                />
            </div>
    </div>
  );
}