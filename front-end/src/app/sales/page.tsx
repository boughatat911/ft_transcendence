import { BookOpen, Wallet, Sparkles, MessageSquare } from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import GuideCard from "@/components/help/GuideCard";
import StatisticCard from "@/components/sales/StatisticCard";

const iconClass = "h-[18px] w-[18px]";

const guides = [
  {
    title: "Total Sales",
    text: "1,284 orders",
    tone: "indigo" as const,
    icon: <BookOpen className={iconClass} />,
    number: 62400,
    cion: "MAD",
    stats: "9.1%",
  },
  {
    title: "Paid Orders",
    text: "92.8% of all orders",
    tone: "emerald" as const,
    icon: <Wallet className={iconClass} />,
    number: 1192,
  },
  {
    title: "Unpaid Orders",
    text: "8,940 MAD outstanding",
    tone: "violet" as const,
    icon: <Sparkles className={iconClass} />,
    number: 67,
  },

  {
    title: "Refunded",
    text: "2,110 MAD returned",
    tone: "violet" as const,
    icon: <Sparkles className={iconClass} />,
    number: 25,
  },
];

export default function Sales() {
  return (
    <div>
      <PageHead
        title="Sales & Orders"
        subtitle="Track every transaction, payment, and refund."
      >
        <button></button>
        <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-card hover:bg-slate-100">
          Export
        </button>
        <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700">
          New sale
        </button>
      </PageHead>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-4">
        {guides.map((g) => (
          <StatisticCard key={g.title} {...g} />
        ))}
      </div>

      <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
        <div className="px-5 py-11 text-center">
          {/* <div className="mx-auto mb-3.5 flex h-[46px] w-[46px] items-center justify-center rounded-[13px] bg-slate-100">
            <MessageSquare className="h-[22px] w-[22px] text-slate-400" strokeWidth={1.8} />
          </div>
          <h4 className="mb-1 text-[14.5px] font-semibold">No open support tickets</h4>
          <p className="mb-4 text-[13px] text-slate-500">
            When you contact support, your conversations will appear here.
          </p>
          <button className="cursor-pointer inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-card hover:bg-slate-100">
            Contact support
          </button> */}
        </div>
      </div>
    </div>
  );
}