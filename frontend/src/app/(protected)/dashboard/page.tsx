"use client";

import { Inter } from "next/font/google";
import { useContext, useEffect, useState } from "react";

import StatisticCard from "@/components/sales/StatisticCard";
import FilterTabs, { FilterTabsProps } from "@/components/sales/FilterTabs";

import {
  Download,
  DollarSign,
  Wallet,
  Briefcase,
  FileSpreadsheet,
  TriangleExclamationPoint,
  TrendingUp,
} from "lucide-react";

import { SalesStat } from "@/components/sales/types";

// --- Chart Imports & Data ---
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { AuthContext } from "@/contexts/AuthContext";

// --- Chart Data Sets ---
const chartData7d = [
  { date: "2026-09-16", revenue: 12000, profit: 4000 },
  { date: "2026-09-17", revenue: 13500, profit: 4800 },
  { date: "2026-09-18", revenue: 12800, profit: 4500 },
  { date: "2026-09-19", revenue: 15500, profit: 5800 },
  { date: "2026-09-20", revenue: 16820, profit: 6340 },
  { date: "2026-09-21", revenue: 17200, profit: 6900 },
  { date: "2026-09-22", revenue: 19500, profit: 8000 },
];

const chartData30d = [
  { date: "2026-08-24", revenue: 8000, profit: 2500 },
  { date: "2026-08-31", revenue: 11000, profit: 4200 },
  { date: "2026-09-07", revenue: 14500, profit: 5100 },
  { date: "2026-09-14", revenue: 16200, profit: 6200 },
  { date: "2026-09-22", revenue: 19500, profit: 8000 },
];

const chartData3m = [
  { date: "2026-07-01", revenue: 45000, profit: 12000 },
  { date: "2026-08-01", revenue: 52000, profit: 15500 },
  { date: "2026-09-01", revenue: 61500, profit: 18400 },
  { date: "2026-09-22", revenue: 68000, profit: 21000 },
];

const chartData1y = [
  { date: "2025-10-01", revenue: 150000, profit: 40000 },
  { date: "2025-12-01", revenue: 185000, profit: 55000 },
  { date: "2026-02-01", revenue: 165000, profit: 48000 },
  { date: "2026-04-01", revenue: 210000, profit: 65000 },
  { date: "2026-06-01", revenue: 245000, profit: 78000 },
  { date: "2026-08-01", revenue: 280000, profit: 92000 },
  { date: "2026-09-22", revenue: 310000, profit: 105000 },
];
// -----------------------

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "#5048e4", // Ensure this is defined in your globals.css or replace with a hex like "#8b5cf6"
  },
  profit: {
    label: "Profit",
    color: "#10b981", // Replace with a hex like "#10b981" if needed
  },
} satisfies ChartConfig;
// -----------------------------

const itr = Inter({
  subsets: ["latin"],
});

const stats: SalesStat[] = [
  {
    title: "Total sales",
    value: "12,450",
    currency: "MAD",
    foot: "vs 11,067 yesterday",
    tone: "indigo",
    stats: "12.5%",
    trendDirection: "up",
    icon: <DollarSign className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Cash Balance",
    value: "28, 650",
    currency: "MAD",
    foot: "Caisse open since 08: 42",
    tone: "emerald",
    stats: "Open",
    icon: <Wallet className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Orders",
    value: "148",
    foot: "vs 137 yesterday",
    stats: "8.2%",
    tone: "amber",
    trendDirection: "up",
    icon: <Briefcase className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Expenses",
    value: "3,240",
    currency: "MAD",
    foot: "6 entries recorded",
    tone: "amber",
    stats: "This month",
    icon: <FileSpreadsheet className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Estimated Profit",
    value: "9,210",
    currency: "MAD",
    foot: "vs last month",
    tone: "amber",
    stats: "15.4%",
    trendDirection: "up",
    icon: <TrendingUp className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Low Stock",
    value: "12",
    currency: "products",
    foot: "Needs attention",
    tone: "red",
    stats: "Action",
    trendDirection: "down",
    icon: <TriangleExclamationPoint className="h-4 w-4 stroke-[1.9]" />,
  },
];

// const Name = "soufiane ";

const buttons = [
  { value: "revenue", label: "revenue", count: 0 },
  { value: "profit", label: "profit", count: 0 },
  { value: "orders", label: "orders", count: 0 },
];

const buttons2 = [
  { value: "week", label: "7D", count: 0 },
  { value: "month", label: "30D", count: 0 },
  { value: "3-months", label: "90D", count: 0 },
  { value: "year", label: "365D", count: 0 },
];

function Range({ stock, maxStock }: { stock: number; maxStock: number }) {
  const percentage = maxStock > 0
    ? Math.min(Math.max((stock / maxStock) * 100, 0), 100)
    : 0;

  const color =
    percentage <= 30 ? "bg-red-500" :
      percentage <= 70 ? "bg-amber-400" :
        "bg-green-500";

  return (
    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-300 ${color}`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

export type LowStockProduct = {
  id: number;
  name: string;
  stock_quantity: number;
  minimum_stock: number;
};

type ProfitChartItem = {
  date: string;
  revenue: number;
  profit: number;
};

type Data = {
  value: string;
  sales: {
    totalSales: string;
  };
  lowStock: {
    total: number;
    array: LowStockProduct[];
  };
  totalProfit: {
    profit: string;
  };
  profitchart: ProfitChartItem[];
};

function Fi({
  tabs,
  activeTab,
  onChange,
  className = "",
}: FilterTabsProps) {
  return (
    <div
      className={`flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm items-center justify-center ${className}`}
    >
      {tabs.map((tab) => {
        const value = typeof tab === "string" ? tab : tab.value;
        const label = typeof tab === "string" ? tab : tab.label;
        const isActive = activeTab === value;

        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={`
              rounded-md px-2 py-2 text-sm font-medium
              transition-all duration-200 ease-in-out
              ${isActive
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              }
            `}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}


export default function DashboardPage() {
  const [st, setst] = useState("revenue");
  const [d, setD] = useState("week");
  const d1: Data = {
    value: "week",
    sales: {
      totalSales: "2050.00",
    },
    lowStock: {
      total: 15,
      array: [],
    },
    totalProfit: {
      profit: "1",
    },
    profitchart: [
      { date: "2025-10-01", revenue: 1, profit: 1, },
    ],
  };

  const [data, setData] = useState(d1);

  const cont = useContext(AuthContext);
  const user = cont?.authUser;
  useEffect(() => {
    async function getData() {
      try {
        const response = await fetch(
          `http://localhost:5000/dashboard/stats?stats=${d}&id=1&orgId=${user.organization_id}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard statistics");
        }

        const extracted: Data = await response.json();
        setData(extracted);
      } catch (error) {
        console.error(error);
      }
    }
    console.log("fetched");
    getData();
  }, [d]);
  console.log(data, user);
  const firstname: string = (user.FullName.split(' '))[0];
  const realDAta = firstname.at(0)?.toUpperCase() + firstname.slice(1);
  // const chartData: chartData[] = data.profitchart
  return (
    <>
      <div className={"page-header " + itr}>
        <div className="page-header-left flex flex-col sm:flex-row sm:justify-between w-full sm:items-center gap-3">
          <div>
            <h1>Good evening {realDAta}</h1>
            <p>Here's what's happening with your business today.</p>
          </div>
          <div className="flex sm:justify-between gap-4 items-center justify-end">
            {/* <select
              className="sm:text-md bg-white shadow-sm border border-slate-200 rounded h-9 sm:h-8 p-0 sm:pl-2 sm:pr-1 flex items-center justify-center hover:bg-[#eee] hover:cursor-pointer transition ease-out duration-200"
            >
              <option value="today">Today</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="12months">Last 12 months</option>
            </select> */}

            <button
              className="w-20 rounded-sm h-9 sm:w-23 sm:h-8 text-sm sm:text-md bg-white shadow-sm border border-slate-200 transition ease-out duration-500 hover:bg-[#eee] flex items-center justify-center gap-1 sm:gap-2"
            >
              <Download size={14} />
              Export
            </button>
          </div>
        </div>
      </div>
      <div className=" flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          {stats.map((s) => (
            <StatisticCard
              key={s.title}
              title={s.title}
              value={
                s.title === "Total sales"
                  ? data.sales?.totalSales
                  : s.title === "Low Stock"
                    ? data.lowStock?.total
                    : s.title === "Estimated Profit" ?
                      data.totalProfit.profit
                      : ""
              }
              currency={s.currency}
              tone={s.tone}
              icon={s.icon}
              stats={s.stats}
              trendDirection={s.trendDirection}
            />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="col-span-1 md:col-span-2 p-3 bg-white shadow-sm border border-slate-200 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-lg font-semibold">Sales Overview</h4>
                <p className="text-xs text-muted-foreground">
                  Revenue and profit performance
                </p>
              </div>
              <div className="flex flex-col xl:flex-row gap-2 items-end">
                <div className="text-xs rounded w-50 flex items-center font-semibold">
                  <Fi
                    tabs={buttons}
                    activeTab={st}
                    onChange={setst}
                    className="w-full"
                  />
                </div>
                <div className=" flex items-center  font-semibold text-xs">
                  <Fi
                    tabs={buttons2}
                    activeTab={d}
                    onChange={setD}
                    className=" "
                  />
                </div>
              </div>
            </div>
            <div className="mt-4">
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <AreaChart data={data.profitchart} margin={{ left: -20, right: 20, top: 15 }}>
                  <CartesianGrid vertical={true} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) =>
                      new Date(value).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    }
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => {
                      const maxValue = Math.max(
                        ...data.profitchart.map((item) => item.revenue)
                      );

                      if (maxValue >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
                      if (maxValue >= 1_000) return `${(value / 1_000).toFixed(1)}k`;

                      return value.toString();
                    }}
                  />
                  <ChartTooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  {(st === "revenue") && (<Area
                    dataKey="revenue"
                    type="natural"
                    fill="url(#fillRevenue)"
                    fillOpacity={0.4}
                    stroke="var(--color-revenue)"
                    strokeWidth={2}
                  />)}
                  {(st === "profit") && (
                    <Area
                      dataKey="profit"
                      type="natural"
                      fill="url(#fillProfit)"
                      fillOpacity={0.2}
                      stroke="var(--color-profit)"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                    />)}
                  <defs>
                    <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="fillProfit" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-profit)" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="var(--color-profit)" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ChartContainer>
            </div>
          </div>
          <div className="col-span-1 p-3 bg-white shadow-sm border border-slate-200 rounded-lg ">
            <div className="flex justify-between items-center">
              <div className="">
                <h4 className="text-lg font-semibold">Low Stock</h4>
                <p className="text-xs text-muted-foreground">
                  {data.lowStock.array.length.toString() + " "} products below minimum
                </p>
              </div>
              <div className="text-xs  font-semibold">
                <button className="text-[#793deb]">View All</button>
              </div>
            </div>
            <div className="mt-4">
              <ul className="divide-y divide-slate-200">
                {data.lowStock.array.map((item) => (
                  <li key={item.id} className="py-2 flex flex-col items-stretch">
                    <div className="w-full flex justify-between items-center px-2 py-1 rounded-md">
                      <span className="text-sm">{item.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {item.stock_quantity}/{item.minimum_stock}
                      </span>
                    </div>

                    <div className="w-full">
                      <Range
                        stock={item.stock_quantity}
                        maxStock={item.minimum_stock}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1  gap-4">
          <div className="flex-1 p-3 bg-white shadow-sm border border-slate-200 rounded-lg">
            <h4 className="text-lg font-semibold">Recent Activity</h4>
            <p className="text-xs text-muted-foreground">Latest updates and actions</p>

          </div>
          <div></div>
        </div>
      </div>
    </>
  );
}