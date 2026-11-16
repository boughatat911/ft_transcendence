import "server-only";
import type { Expense } from "@/types/expense";

export async function getSavedExpenses(): Promise<Expense[]> {
  const response = await fetch(
    (process.env.BACKEND_URL ?? "http://localhost:3001") + "/expenses",
    { cache: "no-store" },
  );
  if (!response.ok) throw new Error("Unable to load saved expenses");
  return response.json();
}
