"use client";

import { Inter } from "next/font/google";
import { useContext, useEffect, useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";
import { Package, PackageCheck, PackagePlus, PackageQuestionMark, UserRound } from "lucide-react";
import StatisticCard from "@/components/sales/StatisticCard";

import {
  RefreshCw,
} from "lucide-react";


import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { AuthContext } from "@/contexts/AuthContext";
import { FilterTabsProps } from "@/components/sales/FilterTabs";
import Link from "next/link";
import { Data, Activity } from "@/types/dashboard";
import PieActiveArc from "@/components/dashboard/CircularGraph";
import EmptyState from "@/components/dashboard/NoProducts";
import Tabs from "@/components/dashboard/Tabs";
import { Range } from "@/components/dashboard/Range";
import { buttons, buttons2, Stats } from "@/data/dashboard";
import { useApiCall } from "@/lib/APICall";
import { refresh } from "next/dist/server/web/spec-extension/revalidate";
import AccessDenied from "@/components/shared/AccessDenied";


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

const itr = Inter({
  subsets: ["latin"],
});

const getRelativeTime = (date: string) => {
  const now = new Date();
  const createdAt = new Date(date);

  const diff = Math.floor((now.getTime() - createdAt.getTime()) / 1000);

  if (diff < 60) return "Just now";

  const minutes = Math.floor(diff / 60);
  if (minutes < 60) return `${minutes} minutes ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);
  return `${days} days ago`;
};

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
    totalProducts: 0,
    bestSellingProducts: [],
    salesTransactions: 0,
  };
  const apiCall = useApiCall();
  const [actvity, setActivity] = useState({} as Activity[]);
  const [refresh, setRefresh] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getActivity() {
      try {
        const response = await apiCall(
          "http://localhost:5000/recent-activities",
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-type": "application/json",
            },
          },
        );
        const activities: Activity[] = await response.json();
        setActivity(activities);
      } catch {
      } finally {
        setLoading(false);
      }
      setRefresh(false);
    }
    getActivity();
    const interval = setInterval(getActivity, 5000);
    console.log("here");
    return () => clearInterval(interval);

  }, [refresh]);


  // console.log("activity ", actvity);
  const [data, setData] = useState(d1);
  const { toast } = useToast();

  const cont = useContext(AuthContext);
  const user = cont?.authUser;
  useEffect(() => {
    async function getData() {
      try {
        const response = await fetch(
          `http://localhost:5000/dashboard/stats?stats=${d}&id=${user.id}&orgId=${user.organization_id}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard statistics");
        }

        const extracted: Data = await response.json();
        setData(extracted);
      } catch {
        toast("Could not load dashboard data", "error");
      } finally {
        setLoading(false);
      }
    }
    getData();
  }, [d]);
  // console.log(data, user);
  const firstname: string = (user.FullName.split(' '))[0];
  const realDAta = firstname.at(0)?.toUpperCase() + firstname.slice(1);
  const chartValues = data.profitchart.map((item) =>
    Number(st === "revenue" ? item.revenue : item.profit)
  );

  const maxValue = Math.max(...chartValues, 0);
  const yAxisMax = maxValue === 0 ? 10 : maxValue * 1.15;
  // const chartData: chartData[] = data.profitchart


  // id: number;
  // name: string;
  // stock_quantity: number;
  // minimum_stock: number;
  console.log(user);
  const lowStockProducts = [{ id: -1, name: "Product's Name", stock_quantity: 0, minimum_stock: 0 }, ...data.lowStock.array];
  if (loading) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
        <BouncingDots className="w-16 text-indigo-600" />
        <p className="mt-4 text-xs font-medium text-slate-400">Loading dashboard...</p>
      </div>
    );
  }
  return (
    <>
      <div className={"page-header " + itr}>
        <div className="page-header-left flex flex-col sm:flex-row sm:justify-between w-full sm:items-center gap-3">
          <div>
            <h1>Good evening {realDAta}</h1>
            <p>Here's what's happening with your business today.</p>
          </div>
        </div>
      </div>
      <div className=" flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {Stats.map((s) => (
            <StatisticCard
              key={s.title}
              title={s.title}
              value={
                s.title === "Revenue"
                  ? data.sales?.totalSales
                  : s.title === "Low Stock"
                    ? data.lowStock?.total
                    : s.title === "Gross Profit" ?
                      data.totalProfit.profit
                      : s.title === "Total Products" ?
                        data.totalProducts
                        : s.title === "Sales Transactions" ?
                          data.salesTransactions : ""
              }
              currency={s.currency}
              tone={s.tone}
              icon={s.icon}
              stats={s.stats}
              className={s.title === "Low Stock" ? "col-span-2 lg:col-span-1" : ""}
              trendDirection={s.trendDirection}
            />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="col-span-2 md:col-span-3 p-3 bg-white shadow-sm border border-slate-200 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-lg font-semibold">Sales Overview</h4>
                <p className="text-xs text-muted-foreground">
                  Revenue and profit performance
                </p>
              </div>
              <div className="flex flex-col xl:flex-row gap-2 items-end">
                <div className="text-xs rounded w-50 flex items-center font-semibold">
                  <Tabs
                    tabs={buttons}
                    activeTab={st}
                    onChange={setst}
                    className="w-full"
                  />
                </div>
                <div className=" flex items-center  font-semibold text-xs">
                  <Tabs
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
                    domain={[0, yAxisMax]}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => {
                      if (maxValue >= 1_000_000)
                        return `${(value / 1_000_000).toFixed(1)}M`;

                      if (maxValue >= 1_000)
                        return `${(value / 1_000).toFixed(1)}k`;

                      return value.toString();
                    }}
                  />
                  <ChartTooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  {(st === "revenue") && (<Area
                    dataKey="revenue"
                    type="monotone"
                    fill="url(#fillRevenue)"
                    fillOpacity={0.4}
                    stroke="var(--color-revenue)"
                    strokeWidth={2}
                  />)}
                  {(st === "profit") && (
                    <Area
                      dataKey="profit"
                      type="monotone"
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
          <div className="col-span-2 lg:col-span-2 p-3 bg-white shadow-sm border border-slate-200 rounded-lg ">
            <div className="flex justify-between items-center">
              <div className="">
                <h4 className="text-lg font-semibold">Best selling products</h4>
                <p className="text-xs text-muted-foreground">
                  Best selling products in your inventory
                </p>
              </div>
              <div className="text-xs  font-semibold">
                <Link href="./sales" className="text-[#793deb]">View All</Link>
              </div>
            </div>
            <div className="mt-4">
              {
                data.bestSellingProducts && data.bestSellingProducts.length > 0 ? <PieActiveArc datapassed={data.bestSellingProducts} /> :
                  <EmptyState
                    icon={PackagePlus}
                    title="No products found"
                    description="You haven't added any products yet. Start building your inventory."
                    actionLabel="Add Product"
                    href="/inventory"
                  />
              }
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="col-span-1 lg:col-span-3 flex flex-col rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-semibold">Low Stock</h4>
                <p className="text-xs text-muted-foreground">
                  {lowStockProducts.length - 1} products below minimum
                </p>
              </div>

              <div className="text-xs font-semibold">
                <Link href="./inventory" className="text-[#793deb]">
                  View All
                </Link>
              </div>
            </div>

            <div className="mt-4 flex-1 min-h-[220px]">
              {lowStockProducts.length > 1 ? (
                <ul className="divide-y divide-slate-200">
                  {lowStockProducts.map((item) => (
                    <li key={item.id} className="flex flex-col items-stretch py-2">
                      <div className="flex w-full items-center justify-between rounded-md px-2 py-1">
                        <span className="text-sm">{item.name}</span>

                        <span className="text-sm text-muted-foreground">
                          {item.id !== -1
                            ? `${item.stock_quantity}/${item.minimum_stock}`
                            : "STOCK / MINIMUM"}
                        </span>
                      </div>

                      <div className="w-full">
                        {item.id !== -1 && (
                          <Range
                            stock={item.stock_quantity}
                            maxStock={item.minimum_stock}
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
                  <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Package size={23} />
                  </div>

                  <h3 className="text-sm font-semibold text-slate-800">
                    No products to show.
                  </h3>

                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    Either you have no low stock products or you don't have permission to see this section.
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="flex-1 col-span-1 lg:col-span-2 p-3 bg-white shadow-sm border border-slate-200 rounded-lg">
            <div className="flex justify-between items-center">
              <div className="">
                <h4 className="text-lg font-semibold">Recent Activity</h4>
                <p className="text-xs text-muted-foreground">Latest updates and actions</p>
              </div>
              <div className="">
                <button
                  onClick={() => setRefresh(true)}
                  className="cursor-pointer rounded-md p-1 transition ease-out duration-500 hover:bg-[#eee] flex items-center justify-center gap-1 sm:gap-2"
                >
                  <RefreshCw
                    color="#9063e1" />
                </button>
              </div>
            </div>
            <div className="mt-4">
              <ul className="divide-y divide-slate-200">
                {actvity && actvity.length > 0 ? actvity.slice(0, 4).map((item) => (
                  <li key={item.id} className="py-2 flex flex-col items-stretch">
                    <div className="w-full flex justify-between items-center px-2 py-1 rounded-md">
                      <span className="text-sm">
                        {item.user?.FullName === user.FullName
                          ? "You "
                          : (item.user?.FullName ?? "Unknown user") + " "}
                        {item.description}</span>
                      <span className="text-sm text-muted-foreground">
                        {getRelativeTime(item.created_at)}
                      </span>
                    </div>
                  </li>
                )) : <p className="text-sm text-muted-foreground">No recent activities found.</p>}
                <li className="py-2 flex flex-col items-stretch flex items-center justify-center">
                  <Link
                    href={'/recentActivities'}
                    className="font-semibold text-[#9063e7] flex items-center justify-center"
                  >
                    Show more
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}