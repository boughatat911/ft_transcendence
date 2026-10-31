import { useEffect, useState } from "react";
import type { ApiCategory, ApiInventory } from "../types/api";
import {
  createCategory,
  createInventory,
  deleteCategory,
  getCategories,
  getInventories,
  type CategoryInput,
  type InventoryInput,
} from "../lib/api/inventory";

export function useInventoryData() {
  const [inventories, setInventories] = useState<ApiInventory[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const [inventoryData, categoryData] = await Promise.all([getInventories(), getCategories()]);
      setInventories(inventoryData);
      setCategories(categoryData);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load inventory data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([getInventories(), getCategories()])
      .then(([inventoryData, categoryData]) => {
        setInventories(inventoryData);
        setCategories(categoryData);
      })
      .catch((requestError) => {
        setError(requestError instanceof Error ? requestError.message : "Unable to load inventory data.");
      })
      .finally(() => setLoading(false));
  }, []);

  const add = async (input: InventoryInput) => {
    const inventory = await createInventory(input);
    await refresh();
    return inventory;
  };

  const addCategory = async (input: CategoryInput) => {
    const category = await createCategory(input);
    await refresh();
    return category;
  };

  const removeCategory = async (id: number) => {
    const result = await deleteCategory(id);
    await refresh();
    return result;
  };

  return {
    inventories,
    categories,
    loading,
    error,
    refresh,
    add,
    addCategory,
    removeCategory,
  };
}