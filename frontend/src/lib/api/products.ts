import { apiGet } from "./client";
import type { ProductPage } from "@/components/caisse/types";

export function getProducts(
  search: string = "",
  page: number = 1,
): Promise<ProductPage> {
  const query = new URLSearchParams({
    search,
    page: String(page),
    limit: "20",
  });

  return apiGet<ProductPage>(`/product?${query.toString()}`);
}

export async function getAllProducts(): Promise<
  import("@/components/caisse/types").Product[]
> {
  const products: import("@/components/caisse/types").Product[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await getProducts("", page);
    products.push(...result.data);
    totalPages = result.meta.total_pages;
    page += 1;
  } while (page <= totalPages);
  return products;
}
