import { useCallback, useEffect, useState } from "react";
import type { ApiProduct } from "../types/api";
import {
  bulkUpdateProducts,
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
  type BulkProductChanges,
} from "../lib/api/products";
import type { ProductInput } from "../types/product";

export function useProducts() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await getProducts());
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refresh);
  }, [refresh]);

  const add = async (input: ProductInput) => {
    await createProduct(input);
    await refresh();
  };
  const edit = async (id: number, input: Partial<ProductInput>) => {
    await updateProduct(id, input);
    await refresh();
  };
  const remove = async (id: number) => {
    await deleteProduct(id);
    await refresh();
  };
  const bulkEdit = async (
    organizationId: number,
    productIds: number[],
    changes: BulkProductChanges,
  ) => {
    const result = await bulkUpdateProducts(organizationId, productIds, changes);
    await refresh();
    return result;
  };

  return { products, loading, error, refresh, add, edit, remove, bulkEdit };
}