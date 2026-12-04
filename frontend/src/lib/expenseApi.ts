import type { ApiExpense, Expense } from "@/types/expense";
import { getApiBase } from "@/utils/api";
import { toExpense } from "@/lib/expenseHelpers";

export const EXPENSES_PAGE_SIZE = 20;

export async function fetchExpensePage(
  month: string,
  unpaidOnly: boolean,
  page: number
): Promise<Expense[]> {
  let url = `${getApiBase()}/expenses?page=${page}`;
  if (month !== "") {
    url = url + `&month=${month}`;
  }
  if (unpaidOnly) {
    url = url + "&status=unpaid";
  }

  const response = await fetch(url, { credentials: "include" });
  if (!response.ok) {
    throw new Error("Could not load your expenses.");
  }
  const data: ApiExpense[] = await response.json();
  return data.map(toExpense);
}

export async function fetchAllExpenses(): Promise<Expense[]> {
  const response = await fetch(`${getApiBase()}/expenses`, { credentials: "include" });
  if (!response.ok) {
    throw new Error("Could not load your expenses.");
  }
  const data: ApiExpense[] = await response.json();
  return data.map(toExpense);
}
