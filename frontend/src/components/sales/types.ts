import type { AvatarColor } from "./EmployeeAvatar";

export type OrderStatus = "paid" | "refunded";

export type OrderItem = {
  id: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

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
  subtotal?: number;
  discount?: number;
  currency?: string;
  status: OrderStatus;
  items?: OrderItem[];
  itemsCount?: number;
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
