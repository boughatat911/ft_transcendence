
import {
  Package,
  Wallet,
  TriangleAlert,
  CircleX,
} from "lucide-react";

interface InventoryStatsProps {
  totalProducts: number;
  stockValue: number;
  lowStock: number;
  outOfStock: number;
}

const cards = [
  {
    label: "Total Products",
    key: "totalProducts",
    icon: Package,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    label: "Total Stock Value",
    key: "stockValue",
    icon: Wallet,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    label: "Low Stock",
    key: "lowStock",
    icon: TriangleAlert,
    color: "bg-amber-50 text-amber-600",
  },
  {
    label: "Out of Stock",
    key: "outOfStock",
    icon: CircleX,
    color: "bg-red-50 text-red-600",
  },
] as const;

export default function InventoryStats({
  totalProducts,
  stockValue,
  lowStock,
  outOfStock,
}: InventoryStatsProps) {
  const values = {
    totalProducts,
    stockValue,
    lowStock,
    outOfStock,
  };

  return (
    <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* {cards.map((card) => {
        const Icon = card.icon;
        const value = values[card.key];

        return (
          <div
            key={card.key}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div
              className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${card.color}`}
            >
              <Icon size={20} />
            </div>

            <p className="text-sm text-slate-500">
              {card.label}
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {card.key === "stockValue"
                ? `${Number(value).toLocaleString("en-US")} MAD`
                : value}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {card.key === "totalProducts"
                ? "Across your catalogue"
                : card.key === "stockValue"
                  ? "At purchase price"
                  : card.key === "lowStock"
                    ? "Below minimum level"
                    : "Unavailable to sell"}
            </p>
          </div>
        );
      })} */}
    </section>
  );
}
