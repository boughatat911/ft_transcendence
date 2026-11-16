import type { Expense } from "@/types/expense";
import { apiGet, apiPost } from "./client";
export const getExpenses = () => apiGet<Expense[]>("/expenses");
export const saveExpense = (expense: Expense) =>
  apiPost<Expense>("/expenses", expense);
