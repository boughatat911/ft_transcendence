import type { ApiCategory, ApiInventory } from "../../types/api";
import { apiRequest } from "./client";

export interface InventoryInput {
  organization_id: number;
  name: string;
  city: string;
}

export interface CategoryInput {
  organization_id: number;
  name: string;
}

export const getInventories = () =>
  apiRequest<ApiInventory[]>("/inventory");

export const getCategories = () =>
  apiRequest<ApiCategory[]>("/categories");

export const createInventory = (input: InventoryInput) =>
  apiRequest<ApiInventory>("/inventory", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const createCategory = (input: CategoryInput) =>
  apiRequest<ApiCategory>("/categories", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const deleteCategory = (id: number) =>
  apiRequest<{ deleted: boolean; id: number }>(`/categories/${id}`, {
    method: "DELETE",
  });