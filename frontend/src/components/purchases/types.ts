export type Purchase = {
  id: string;
  supplier: string;
  product: string;
  initials: string;
  date: string;
  items: number;
  total: number;
  status: "Paid" | "Pending";
  productId?: number;
  sellingPrice?: number;
  vatRate?: number;
  vatDeductible?: boolean;
  paymentMethod?: string;
  dueDate?: string;
};

export type TopSupplier = {
  name: string;
  pct: number;
  value: string;
};

export type PurchaseStat = {
  title: string;
  value: number;
  currency?: string;
  tone: "indigo" | "amber" | "green" | "sky" | "red" | "emerald";
  icon: React.ReactNode;
  foot: string;
};
