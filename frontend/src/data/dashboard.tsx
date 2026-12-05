import {
  DollarSign,
  Briefcase,
  TriangleExclamationPoint,
  TrendingUp,
  Package,
} from "lucide-react";

import { SalesStat } from "@/components/sales/types";


export const Stats: SalesStat[] = [
  {
    title: "Revenue",
    value: "12,450",
    currency: "MAD",
    foot: "vs previous period",
    tone: "indigo",
    stats: "12.5%",
    trendDirection: "up",
    icon: <DollarSign className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Gross Profit",
    value: "9,210",
    currency: "MAD",
    foot: "vs previous period",
    tone: "emerald",
    stats: "15.4%",
    trendDirection: "up",
    icon: <TrendingUp className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Total Products",
    value: "0",
    currency: "product",
    foot: "Products in inventory",
    tone: "indigo",
    stats: "",
    icon: <Package className="h-4 w-4 stroke-[1.9]" />,
  },
  {
    title: "Sales Transactions",
    value: "148",
    foot: "vs previous period",
    stats: "8.2%",
    tone: "amber",
    trendDirection: "up",
    icon: <Briefcase className="h-4 w-4 stroke-[1.9]" />,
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

export const buttons = [
  { value: "revenue", label: "Revenue", count: 0 },
  { value: "profit", label: "Profit", count: 0 },
  { value: "orders", label: "Orders", count: 0 },
];

export const buttons2 = [
  { value: "week", label: "7D", count: 0 },
  { value: "month", label: "30D", count: 0 },
  { value: "3-months", label: "90D", count: 0 },
  { value: "year", label: "365D", count: 0 },
];
