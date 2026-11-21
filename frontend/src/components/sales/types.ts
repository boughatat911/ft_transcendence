import { AvatarColor } from "./EmployeeAvatar";

export type OrderStatus = string;

export type Order = {
  id: string;
  customer: string;
  date: string;
  employee: {
    name: string;
    initials?: string;
    color?: AvatarColor;
  };
  payment: string;
  total: number;
  currency?: string;
  status: OrderStatus;
};

export type Payment = {
  id: string;
  amount: number;
  status: "pending" | "processing" | "success" | "failed";
  email: string;
};

export type SalesStat = {
  title: string;
  value: string;
  currency?: string;
  foot: string;
  tone: "indigo" | "emerald" | "amber" | "red" | "sky";
  icon: React.ReactNode;
  stats?: string;
  trendDirection?: "up" | "down";
};
