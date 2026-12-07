import type { AvatarColor } from "./EmployeeAvatar";

export type OrderStatus = "paid" | "refunded";

export type Order = {
  id: string;
  customer: string;
  date: string;
  employee: {
    name: string;
    initials?: string;
    color?: AvatarColor;
    profilePicture?: string | null;
  };
  payment: string;
  total: number;
  currency?: string;
  status: OrderStatus;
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
