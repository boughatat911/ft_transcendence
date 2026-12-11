import {
  DollarSign,
  Briefcase,
  TriangleExclamationPoint,
  TrendingUp,
  Package,
} from "lucide-react";

import { SalesStat } from "@/components/sales/types";


export const Stats: (SalesStat & { key: string; titleKey: string; footKey: string })[] = [
  {
    key: "revenue",
    title: "Revenue",
    titleKey: "dashboard.revenue",
    value: "12,450",
    currency: "MAD",
    foot: "vs previous period",
    footKey: "sales.vsPerviousPeriod",
    tone: "indigo",
    stats: "12.5%",
    trendDirection: "up",
    icon: <DollarSign className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    key: "grossProfit",
    title: "Gross Profit",
    titleKey: "dashboard.grossProfit",
    value: "9,210",
    currency: "MAD",
    foot: "vs previous period",
    footKey: "sales.vsPerviousPeriod",
    tone: "emerald",
    stats: "15.4%",
    trendDirection: "up",
    icon: <TrendingUp className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    key: "totalProducts",
    title: "Total Products",
    titleKey: "common.totalProducts",
    value: "0",
    currency: "product",
    foot: "Products in inventory",
    footKey: "sales.productsInInventory",
    tone: "indigo",
    stats: "",
    icon: <Package className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    key: "salesTransactions",
    title: "Sales Transactions",
    titleKey: "dashboard.salesTransactions",
    value: "148",
    foot: "vs previous period",
    footKey: "sales.vsPerviousPeriod",
    stats: "8.2%",
    tone: "amber",
    trendDirection: "up",
    icon: <Briefcase className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    key: "lowStock",
    title: "Low Stock",
    titleKey: "common.lowStock",
    value: "12",
    currency: "products",
    foot: "Needs attention",
    footKey: "sales.needsAttention",
    tone: "red",
    stats: "Action",
    trendDirection: "down",
    icon: <TriangleExclamationPoint className="h-4 w-4 stroke-[1.9]" />,
  },
];

export const buttons = [
  { value: "revenue", label: "Revenue", labelKey: "dashboard.revenue", count: 0 },
  { value: "profit", label: "Profit", labelKey: "dashboard.profit", count: 0 },
];

export const buttons2 = [
  { value: "week", label: "7D", labelKey: "dashboard.week", count: 0 },
  { value: "month", label: "30D", labelKey: "dashboard.month", count: 0 },
  { value: "3-months", label: "90D", labelKey: "dashboard.threeMonths", count: 0 },
  { value: "year", label: "365D", labelKey: "dashboard.year", count: 0 },
];
