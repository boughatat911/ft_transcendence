"use client";

import { BookOpen, Wallet, Sparkles, MessageSquare } from "lucide-react";
import PageHead from "@/components/ui/PageHead";
import StatisticCard from "@/components/sales/StatisticCard";
import SelectField from "@/components/settings/SelectField";
import { useState } from "react";
import { div } from "motion/react-client";
import RubberSegment from '@/components/ExternelTools/RubberSegmentComponent/RubberSegment';
import { Search } from "lucide-react";
import { Table } from "@/components/ui/table";

// import { TableHelper } from "@/components/ui/table"
import { type DataTableFeatures } from "@/components/sales/Table"
 


type Payment = {
  id: string
  amount: number
  status: "pending" | "processing" | "success" | "failed"
  email: string
}

export const payments: Payment[] = [
  {
    id: "728ed52f",
    amount: 100,
    status: "pending",
    email: "m@example.com",
  },
  {
    id: "489e1d42",
    amount: 125,
    status: "processing",
    email: "example@gmail.com",
  },
  // ...
]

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


const monthDates = [
  { value: "thismonth", label: "This month" },
  { value: "today", label: "Today" },
  { value: "last30days", label: "Last 30 days" },
];

const allEmployess = [
  { value: "user1", label: "SKAFKAF" },
  { value: "user2", label: "SKARKAL" },
];


const payementMethod = [
    { value: "user1", label: "Cash" },
    { value: "user2", label: "CIH" },
  ];


type Date = {
  dateType: string;

  // dateMonth: monthDates;
};

const defaultSales : Date = {
  dateType: "thismonth",
  // dateMonth: monthDates;
};

type Props = {
  data: Date;
  onChange: (changes: Partial<Date>) => void;
};

// function createColumnHelper()

// const columnHelper = createColumnHelper<DataTableFeatures, Payment>()
 
// export const columns = columnHelper.columns([
//   columnHelper.accessor("status", {
//     header: "Status",
//   }),
//   columnHelper.accessor("email", {
//     header: "Email",
//   }),
//   columnHelper.accessor("amount", {
//     header: "Amount",
//   }),
// ])


function X({data, onChange}: Props) {
  return (
    <div className="flex inline-flex">
          <SelectField
            label=""
            value={data.dateType}
            onChange={(v) => onChange({ dateType: v })}
            options={monthDates}
            inline ={true}
          />
        <button className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 shadow-card hover:bg-slate-100">
          Export
        </button>
        <button className="cursor-pointer rounded-lg bg-indigo-600 px-3.5 text-[13px] font-semibold text-white shadow-card hover:bg-indigo-700">
          New sale
        </button>
    </div>
  )
}

export default function Sales() {
  const [sales, setSales] = useState<Date>(defaultSales);
  const [saved, setSaved] = useState(false);

  const update = (changes: Partial<Date>) => {
    setSales((prev) => ({ ...prev, ...changes }));
    setSaved(false);
  };

  return (
    <div>
      <div className="">
        <PageHead
          title="Sales & Orders"
          subtitle="Track every transaction, payment, and refund."
        >
          <X data={sales} onChange={update}></X>
        </PageHead>
      </div>
      
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-4">
        {guides.map((g) => (
          <StatisticCard key={g.title} {...g} />
        ))}
      </div>

      <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
        <div className="px-5 py-11 text-center">
          <div className="flex justify-between">
            <div className="relative max-w-[380px] flex">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                    type="text"
                    placeholder="Search products, orders, employees…"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-[13px] outline-none placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white"
                />
                <SelectField
                  label=""
                  value={"SKAFKAF"}
                  onChange={update}
                  options={allEmployess}
                  inline ={true}
                />
                <SelectField
                  label=""
                  value={"Cash"}
                  onChange={update}
                  options={payementMethod}
                  inline ={true}
                />
            </div>

            <RubberSegment
                defaultValue="All"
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
          <div>
            
            {/* <Table></Table> */}
          </div>
        </div>
      </div>
    </div>
  // </div>
  );
}