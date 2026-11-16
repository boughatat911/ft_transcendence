"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import PageHead from "@/components/ui/PageHead";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api/client";

type Inventory = { id: number; name: string; city: string };
type Category = { id: number; name: string };
type Product = {
  id: number;
  inventory_id: number;
  category_id: number | null;
  name: string;
  sku: string;
  purchase_price: string;
  selling_price: string;
  stock_quantity: number;
  minimum_stock: number;
};
type ProductPage = {
  data: Product[];
  meta: { total_pages: number; total: number };
};
const inputClass = "rounded border bg-white p-2";
const empty = {
  name: "",
  sku: "",
  inventory_id: "",
  category_id: "",
  purchase_price: "",
  selling_price: "",
  stock_quantity: "0",
  minimum_stock: "0",
};

export default function InventoryClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [inventories, setInventories] = useState<Inventory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const refresh = useCallback(() => setReload((value) => value + 1), []);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const query = new URLSearchParams({
          search,
          page: String(page),
          limit: "20",
        });
        const [productRows, inventoryRows, categoryRows] = await Promise.all([
          apiGet<ProductPage>("/product?" + query),
          apiGet<Inventory[]>("/inventory"),
          apiGet<Category[]>("/categories"),
        ]);
        if (!cancelled) {
          setProducts(productRows.data);
          setPages(productRows.meta.total_pages);
          setInventories(inventoryRows);
          setCategories(categoryRows);
          if (page > 1 && page > productRows.meta.total_pages)
            setPage(Math.max(1, productRows.meta.total_pages));
        }
      } catch (error) {
        if (!cancelled)
          setError(
            error instanceof Error ? error.message : "Unable to load inventory",
          );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [page, search, reload]);

  async function saveProduct(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    const body = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      inventory_id: Number(form.inventory_id),
      category_id: form.category_id ? Number(form.category_id) : null,
      purchase_price: Number(form.purchase_price),
      selling_price: Number(form.selling_price),
      minimum_stock: Number(form.minimum_stock),
      // Existing stock is adjusted through the stock-movement form.
      ...(editing === null && { stock_quantity: Number(form.stock_quantity) }),
    };
    try {
      if (editing === null) await apiPost("/product", body);
      else await apiPatch("/product/" + editing, body);
      setEditing(null);
      setForm(empty);
      refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to save product",
      );
    } finally {
      setSaving(false);
    }
  }

  async function createReference(
    event: FormEvent<HTMLFormElement>,
    path: string,
  ) {
    event.preventDefault();
    if (saving) return;
    const element = event.currentTarget;
    const data = new FormData(element);
    setSaving(true);
    setError("");
    try {
      const body =
        path === "/inventory"
          ? {
              organization_id: 1,
              name: data.get("name"),
              city: data.get("city"),
            }
          : { name: data.get("name") };
      await apiPost(path, body);
      element.reset();
      refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save");
    } finally {
      setSaving(false);
    }
  }

  async function adjustStock(
    event: FormEvent<HTMLFormElement>,
    productId: number,
  ) {
    event.preventDefault();
    if (saving) return;
    const element = event.currentTarget;
    const data = new FormData(element);
    setSaving(true);
    setError("");
    try {
      await apiPost("/product/" + productId + "/stock-movements", {
        type: "adjustment",
        quantity: Number(data.get("quantity")),
        note: String(data.get("note") ?? ""),
      });
      element.reset();
      refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to adjust stock",
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct() {
    if (!deleting || saving) return;
    setSaving(true);
    setError("");
    try {
      await apiDelete("/product/" + deleting.id);
      setDeleting(null);
      refresh();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to delete product",
      );
    } finally {
      setSaving(false);
    }
  }

  function editProduct(product: Product) {
    setEditing(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      inventory_id: String(product.inventory_id),
      category_id: product.category_id ? String(product.category_id) : "",
      purchase_price: product.purchase_price,
      selling_price: product.selling_price,
      stock_quantity: String(product.stock_quantity),
      minimum_stock: String(product.minimum_stock),
    });
  }

  return (
    <div className="space-y-6">
      <PageHead
        title="Inventory"
        subtitle="Products, warehouses and stock movements."
      >
        <button onClick={refresh} disabled={loading || saving}>
          Refresh
        </button>
      </PageHead>
      {error && <p role="alert">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <form
          onSubmit={(event) => createReference(event, "/inventory")}
          className="rounded-xl border bg-white p-4"
        >
          <fieldset disabled={saving} className="flex flex-wrap gap-2">
            <legend className="font-semibold">Add warehouse</legend>
            <label>
              Name <input required name="name" className={inputClass} />
            </label>
            <label>
              City <input required name="city" className={inputClass} />
            </label>
            <button type="submit">Save warehouse</button>
          </fieldset>
        </form>
        <form
          onSubmit={(event) => createReference(event, "/categories")}
          className="rounded-xl border bg-white p-4"
        >
          <fieldset disabled={saving} className="flex flex-wrap gap-2">
            <legend className="font-semibold">Add category</legend>
            <label>
              Name <input required name="name" className={inputClass} />
            </label>
            <button type="submit">Save category</button>
          </fieldset>
        </form>
      </div>
      <form onSubmit={saveProduct} className="rounded-xl border bg-white p-4">
        <fieldset disabled={saving} className="grid gap-3 md:grid-cols-2">
          <legend className="font-semibold">
            {editing === null ? "Add product" : "Edit product"}
          </legend>
          <label>
            Name{" "}
            <input
              required
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </label>
          <label>
            SKU{" "}
            <input
              required
              maxLength={50}
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className={inputClass}
            />
          </label>
          <label>
            Warehouse{" "}
            <select
              required
              value={form.inventory_id}
              onChange={(e) =>
                setForm({ ...form, inventory_id: e.target.value })
              }
              className={inputClass}
            >
              <option value="">Choose warehouse</option>
              {inventories.map((inventory) => (
                <option key={inventory.id} value={inventory.id}>
                  {inventory.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Category{" "}
            <select
              value={form.category_id}
              onChange={(e) =>
                setForm({ ...form, category_id: e.target.value })
              }
              className={inputClass}
            >
              <option value="">Uncategorized</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Purchase price (MAD){" "}
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.purchase_price}
              onChange={(e) =>
                setForm({ ...form, purchase_price: e.target.value })
              }
              className={inputClass}
            />
          </label>
          <label>
            Selling price (MAD){" "}
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.selling_price}
              onChange={(e) =>
                setForm({ ...form, selling_price: e.target.value })
              }
              className={inputClass}
            />
          </label>
          {editing === null && (
            <label>
              Opening stock{" "}
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock_quantity}
                onChange={(e) =>
                  setForm({ ...form, stock_quantity: e.target.value })
                }
                className={inputClass}
              />
            </label>
          )}
          <label>
            Minimum stock{" "}
            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.minimum_stock}
              onChange={(e) =>
                setForm({ ...form, minimum_stock: e.target.value })
              }
              className={inputClass}
            />
          </label>
          <button
            type="submit"
            className="rounded bg-indigo-600 p-2 text-white"
          >
            {saving ? "Saving..." : "Save product"}
          </button>
          {editing !== null && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setForm(empty);
              }}
            >
              Cancel edit
            </button>
          )}
        </fieldset>
      </form>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSearch(searchInput);
        }}
        className="flex gap-3"
      >
        <input
          aria-label="Search products"
          placeholder="Name or SKU"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className={inputClass}
        />
        <button>Search</button>
      </form>
      {loading ? (
        <p role="status">Loading products...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="p-3">Product</th>
                <th>SKU</th>
                <th>Price (MAD)</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-t">
                  <td className="p-3">{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{Number(product.selling_price).toFixed(2)}</td>
                  <td>{product.stock_quantity}</td>
                  <td className="space-x-3 p-3">
                    <button
                      disabled={saving}
                      onClick={() => editProduct(product)}
                    >
                      Edit
                    </button>
                    <button
                      disabled={saving}
                      onClick={() => setDeleting(product)}
                    >
                      Delete
                    </button>
                    <details>
                      <summary>Adjust stock</summary>
                      <form
                        onSubmit={(event) => adjustStock(event, product.id)}
                        className="flex flex-wrap gap-2 py-2"
                      >
                        <label>
                          Change (+ / −){" "}
                          <input
                            required
                            name="quantity"
                            type="number"
                            step="1"
                            className={inputClass}
                          />
                        </label>
                        <label>
                          Reason{" "}
                          <input required name="note" className={inputClass} />
                        </label>
                        <button disabled={saving}>Apply adjustment</button>
                      </form>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <p className="p-4">No products found.</p>}
        </div>
      )}
      {deleting && (
        <div role="alert" className="rounded border p-4">
          <p>Delete {deleting.name}?</p>
          <button disabled={saving} onClick={removeProduct}>
            Confirm deletion
          </button>
          <button
            disabled={saving}
            onClick={() => setDeleting(null)}
            className="ml-4"
          >
            Cancel
          </button>
        </div>
      )}
      <div className="flex gap-4">
        <button
          disabled={loading || page <= 1}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <span>
          Page {page} of {Math.max(1, pages)}
        </span>
        <button
          disabled={loading || page >= pages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
