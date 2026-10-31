"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Download,
  Package,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import InventoryStats from "../../src/components/inventory/InventoryStats";
import ProductTable from "../../src/components/inventory/ProductTable";
import { useInventoryData } from "../../src/hooks/useInventory";
import { useProducts } from "../../src/hooks/useProducts";
import type { ApiProduct } from "../../src/types/api";
import type { Product, ProductInput } from "../../src/types/product";

type FormState = Omit<ProductInput, "inventory_id" | "category_id"> & {
  inventory_id: string;
  category_id: string;
};

const emptyForm: FormState = {
  inventory_id: "",
  category_id: "",
  name: "",
  sku: "",
  description: "",
  purchase_price: 0,
  selling_price: 0,
  stock_quantity: 0,
  minimum_stock: 0,
};

function toProduct(
  product: ApiProduct,
  categoryNames: Map<number, string>,
): Product {
  return {
    id: product.id,
    inventoryId: product.inventory_id,
    categoryId: product.category_id,
    name: product.name,
    description: product.description,
    sku: product.sku,
    category: product.category_id
      ? categoryNames.get(product.category_id) ?? "Uncategorised"
      : "Uncategorised",
    purchasePrice: Number(product.purchase_price),
    sellingPrice: Number(product.selling_price),
    stock: product.stock_quantity,
    minStock: product.minimum_stock,
    lastUpdated: product.updated_at,
  };
}

function formatUpdated(value: string | null) {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function InventoryPage() {
  const productState = useProducts();
  const inventoryState = useInventoryData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("name");
  const [selected, setSelected] = useState<Product | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkEditOpen, setBulkEditOpen] = useState(false);
  const [bulkOrganizationId, setBulkOrganizationId] = useState("1");
  const [bulkCategoryId, setBulkCategoryId] = useState("");
  const [bulkMinimumStock, setBulkMinimumStock] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [inventoryFormOpen, setInventoryFormOpen] = useState(false);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    organization_id: "1",
    name: "",
  });
  const [inventoryForm, setInventoryForm] = useState({
    organization_id: "1",
    name: "boughatat",
    city: "Casablanca",
  });
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [savingInventory, setSavingInventory] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const categoryNames = useMemo(
    () => new Map(inventoryState.categories.map((item) => [item.id, item.name])),
    [inventoryState.categories],
  );
  const products = useMemo(
    () => productState.products.map((product) => toProduct(product, categoryNames)),
    [productState.products, categoryNames],
  );
  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return [...products]
      .filter((product) => {
        const matchesQuery =
          !normalizedQuery ||
          product.name.toLowerCase().includes(normalizedQuery) ||
          product.sku.toLowerCase().includes(normalizedQuery);
        const matchesCategory = category === "all" || String(product.categoryId) === category;
        const matchesStatus =
          status === "all" ||
          (status === "out" && product.stock === 0) ||
          (status === "low" && product.stock > 0 && product.stock <= product.minStock) ||
          (status === "in" && product.stock > product.minStock);
        return matchesQuery && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        if (sort === "stock") return a.stock - b.stock;
        if (sort === "price") return b.sellingPrice - a.sellingPrice;
        return a.name.localeCompare(b.name);
      });
  }, [products, query, category, status, sort]);

  const stats = useMemo(
    () => ({
      totalProducts: products.length,
      stockValue: products.reduce((sum, product) => sum + product.purchasePrice * product.stock, 0),
      lowStock: products.filter((product) => product.stock > 0 && product.stock <= product.minStock).length,
      outOfStock: products.filter((product) => product.stock === 0).length,
    }),
    [products],
  );

  function openCreate() {
    setSelected(null);
    setFormOpen(true);
    setActionError(null);
    setForm({
      ...emptyForm,
      inventory_id: inventoryState.inventories[0] ? String(inventoryState.inventories[0].id) : "",
    });
  }

  function openEdit(product: Product) {
    setSelected(product);
    setFormOpen(true);
    setActionError(null);
    setForm({
      inventory_id: String(product.inventoryId),
      category_id: product.categoryId ? String(product.categoryId) : "",
      name: product.name,
      sku: product.sku,
      description: product.description ?? "",
      purchase_price: product.purchasePrice,
      selling_price: product.sellingPrice,
      stock_quantity: product.stock,
      minimum_stock: product.minStock,
    });
  }

  async function handleInventorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingInventory(true);
    setActionError(null);
    try {
      await inventoryState.add({
        organization_id: Number(inventoryForm.organization_id),
        name: inventoryForm.name.trim(),
        city: inventoryForm.city.trim(),
      });
      setInventoryFormOpen(false);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to create inventory.");
    } finally {
      setSavingInventory(false);
    }

  }

  async function handleCategorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingInventory(true);
    setActionError(null);
    try {
      const createdCategory = await inventoryState.addCategory({
        organization_id: Number(categoryForm.organization_id),
        name: categoryForm.name.trim(),
      });
      setCategory(createdCategory.id.toString());
      setCategoryFormOpen(false);
      setCategoryForm({ ...categoryForm, name: "" });
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to create category.");
    } finally {
      setSavingInventory(false);
    }

  }

  async function handleCategoryDelete() {
    const categoryId = Number(category);
    const selectedCategory = inventoryState.categories.find(
      (item) => item.id === categoryId,
    );

    if (!selectedCategory || !window.confirm(
      `Delete "${selectedCategory.name}"? Products using it will become uncategorised.`,
    )) {
      return;
    }

    setSavingInventory(true);
    setActionError(null);
    try {
      await inventoryState.removeCategory(categoryId);
      setCategory("all");
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete category.",
      );
    } finally {
      setSavingInventory(false);
    }
  }

  async function handleBulkEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const changes: { category_id?: number | null; minimum_stock?: number } = {};
    if (bulkCategoryId === "null") changes.category_id = null;
    else if (bulkCategoryId) changes.category_id = Number(bulkCategoryId);
    if (bulkMinimumStock !== "") changes.minimum_stock = Number(bulkMinimumStock);
    if (Object.keys(changes).length === 0) {
      setActionError("Choose at least one field to update.");
      return;
    }

    setSaving(true);
    setActionError(null);
    try {
      await productState.bulkEdit(Number(bulkOrganizationId), selectedIds, changes);
      setSelectedIds([]);
      setBulkEditOpen(false);
      setBulkCategoryId("");
      setBulkMinimumStock("");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to bulk edit products.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setActionError(null);
    try {
      const input: ProductInput = {
        inventory_id: Number(form.inventory_id),
        category_id: form.category_id ? Number(form.category_id) : null,
        name: form.name.trim(),
        sku: form.sku.trim(),
        description: (form.description ?? "").trim(),
        purchase_price: Number(form.purchase_price),
        selling_price: Number(form.selling_price),
        stock_quantity: Number(form.stock_quantity),
        minimum_stock: Number(form.minimum_stock),
      };
      if (selected) await productState.edit(selected.id, input);
      else await productState.add(input);
      setSelected(null);
      setFormOpen(false);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    try {
      await productState.remove(product.id);
      if (selected?.id === product.id) {
        setSelected(null);
        setFormOpen(false);
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to delete product.");
    }
  }

  const loadError = productState.error ?? inventoryState.error;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">SellerFlow</p>
            <h1 className="text-3xl font-bold tracking-tight">Inventory</h1>
            <p className="mt-1 text-sm text-slate-500">Manage products, stock levels, and product information.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50" type="button">
              <Upload size={16} /> Import
            </button>
            <button className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50" type="button">
              <Download size={16} /> Export
            </button>
            <button onClick={openCreate} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700" type="button">
              <Plus size={17} /> Add product
            </button>
            <button onClick={() => { setActionError(null); setInventoryFormOpen(true); }} className="inline-flex h-10 items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 text-sm font-semibold text-indigo-700 hover:bg-indigo-100" type="button">
              <Package size={16} /> Add inventory
            </button>
          </div>
        </header>

        <InventoryStats {...stats} />

        {/* {loadError && (
          <div className="mb-5 flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{loadError}</span>
            <button className="font-semibold underline" onClick={() => { void productState.refresh(); }} type="button">Retry</button>
          </div>
        )} */}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
            <label className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={17} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:bg-white" placeholder="Search by name or SKU..." />
            </label>
            <div className="flex items-center gap-2">
              <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700">
                <option value="all">All categories</option>
                {inventoryState.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              {category !== "all" && (
                <button
                  type="button"
                  title="Delete selected category"
                  disabled={savingInventory}
                  onClick={() => void handleCategoryDelete()}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 px-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  <Trash2 size={15} /> Delete category
                </button>
              )}
              <button
                onClick={() => { setActionError(null); setCategoryFormOpen(true); }}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                type="button"
              >
                <Plus size={15} /> Create category
              </button>
            </div>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700">
              <option value="all">All stock status</option>
              <option value="in">In stock</option>
              <option value="low">Low stock</option>
              <option value="out">Out of stock</option>
            </select>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700">
              <option value="name">Sort: Name A-Z</option>
              <option value="stock">Sort: Stock low-high</option>
              <option value="price">Sort: Price high-low</option>
            </select>
            <button onClick={() => { void Promise.all([productState.refresh(), inventoryState.refresh()]); }} className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-500 hover:bg-slate-50" type="button">
              <RefreshCw size={16} /> Refresh
            </button>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => { setActionError(null); setBulkEditOpen(true); }}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Bulk edit{selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
            </button>
          </div>
          {productState.loading || inventoryState.loading ? (
            <div className="px-6 py-20 text-center text-sm text-slate-500">Loading inventory...</div>
          ) : (
            <ProductTable
              products={filteredProducts}
              selectedIds={selectedIds}
              onSelectionChange={setSelectedIds}
              onEdit={openEdit}
              onDelete={(product) => { void handleDelete(product); }}
            />
          )}
          <div className="border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
            Showing {filteredProducts.length} of {products.length} products
          </div>
        </section>

        {selected && (
          <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Product details</h2>
                <p className="text-sm text-slate-500">{selected.name} · Updated {formatUpdated(selected.lastUpdated)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-md p-2 text-slate-400 hover:bg-slate-100" type="button"><X size={18} /></button>
            </div>
            <p className="text-sm text-slate-600">{selected.description || "No description provided."}</p>
          </section>
        )}
      </div>

      {formOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/30 p-4">
          <form onSubmit={handleSubmit} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div><h2 className="text-xl font-semibold">{selected ? "Edit product" : "Add product"}</h2><p className="mt-1 text-sm text-slate-500">Keep your stock and pricing information up to date.</p></div>
              <button type="button" onClick={() => { setSelected(null); setFormOpen(false); setForm(emptyForm); }} className="rounded-md p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            {actionError && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2"><span className="mb-1 block text-sm font-medium">Product name</span><input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="field" /></label>
              <label><span className="mb-1 block text-sm font-medium">SKU</span><input required maxLength={50} value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} className="field" /></label>
              <label><span className="mb-1 block text-sm font-medium">Inventory</span><select required value={form.inventory_id} onChange={(event) => setForm({ ...form, inventory_id: event.target.value })} className="field"><option value="">Select inventory</option>{inventoryState.inventories.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.city}</option>)}</select></label>
              <label><span className="mb-1 block text-sm font-medium">Category</span><select value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })} className="field"><option value="">No category</option>{inventoryState.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
              <label><span className="mb-1 block text-sm font-medium">Purchase price (MAD)</span><input required min="0" step="0.01" type="number" value={form.purchase_price} onChange={(event) => setForm({ ...form, purchase_price: Number(event.target.value) })} className="field" /></label>
              <label><span className="mb-1 block text-sm font-medium">Selling price (MAD)</span><input required min="0" step="0.01" type="number" value={form.selling_price} onChange={(event) => setForm({ ...form, selling_price: Number(event.target.value) })} className="field" /></label>
              <label><span className="mb-1 block text-sm font-medium">Stock quantity</span><input required min="0" step="1" type="number" value={form.stock_quantity} onChange={(event) => setForm({ ...form, stock_quantity: Number(event.target.value) })} className="field" /></label>
              <label><span className="mb-1 block text-sm font-medium">Minimum stock</span><input required min="0" step="1" type="number" value={form.minimum_stock} onChange={(event) => setForm({ ...form, minimum_stock: Number(event.target.value) })} className="field" /></label>
              <label className="sm:col-span-2"><span className="mb-1 block text-sm font-medium">Description</span><textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="field resize-y" /></label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => { setSelected(null); setFormOpen(false); setForm(emptyForm); }} className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button disabled={saving} type="submit" className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"><Package size={16} />{saving ? "Saving..." : "Save product"}</button>
            </div>
          </form>
        </div>
      )}

      {bulkEditOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/30 p-4">
          <form onSubmit={handleBulkEdit} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-semibold">Bulk edit products</h2>
                <p className="mt-1 text-sm text-slate-500">{selectedIds.length} products selected.</p>
              </div>
              <button type="button" onClick={() => setBulkEditOpen(false)} className="rounded-md p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            {actionError && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>}
            <div className="grid gap-4">
              <label>
                <span className="mb-1 block text-sm font-medium">Organization ID</span>
                <input required min="1" type="number" value={bulkOrganizationId} onChange={(event) => setBulkOrganizationId(event.target.value)} className="field" />
              </label>
              <label>
                <span className="mb-1 block text-sm font-medium">Category</span>
                <select value={bulkCategoryId} onChange={(event) => setBulkCategoryId(event.target.value)} className="field">
                  <option value="">Keep unchanged</option>
                  <option value="null">Remove category</option>
                  {inventoryState.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              <label>
                <span className="mb-1 block text-sm font-medium">Minimum stock</span>
                <input min="0" step="1" type="number" value={bulkMinimumStock} onChange={(event) => setBulkMinimumStock(event.target.value)} placeholder="Keep unchanged" className="field" />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setBulkEditOpen(false)} className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button disabled={saving} type="submit" className="h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{saving ? "Updating..." : "Update products"}</button>
            </div>
          </form>
        </div>
      )}

      {inventoryFormOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/30 p-4">
          <form onSubmit={handleInventorySubmit} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div><h2 className="text-xl font-semibold">Add inventory</h2><p className="mt-1 text-sm text-slate-500">Create a warehouse for your products.</p></div>
              <button type="button" onClick={() => setInventoryFormOpen(false)} className="rounded-md p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            {actionError && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>}
            <div className="grid gap-4">
              <label><span className="mb-1 block text-sm font-medium">Organization ID</span><input required min="1" type="number" value={inventoryForm.organization_id} onChange={(event) => setInventoryForm({ ...inventoryForm, organization_id: event.target.value })} className="field" /></label>
              <label><span className="mb-1 block text-sm font-medium">Inventory name</span><input required maxLength={100} value={inventoryForm.name} onChange={(event) => setInventoryForm({ ...inventoryForm, name: event.target.value })} className="field" /></label>
              <label><span className="mb-1 block text-sm font-medium">City</span><input required maxLength={100} value={inventoryForm.city} onChange={(event) => setInventoryForm({ ...inventoryForm, city: event.target.value })} className="field" /></label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setInventoryFormOpen(false)} className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button disabled={savingInventory} type="submit" className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"><Package size={16} />{savingInventory ? "Creating..." : "Create inventory"}</button>
            </div>
          </form>
        </div>
      )}

      {categoryFormOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/30 p-4">
          <form onSubmit={handleCategorySubmit} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div><h2 className="text-xl font-semibold">Create category</h2><p className="mt-1 text-sm text-slate-500">Add a category for organizing products.</p></div>
              <button type="button" onClick={() => setCategoryFormOpen(false)} className="rounded-md p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            {actionError && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>}
            <div className="grid gap-4">
              <label><span className="mb-1 block text-sm font-medium">Organization ID</span><input required min="1" type="number" value={categoryForm.organization_id} onChange={(event) => setCategoryForm({ ...categoryForm, organization_id: event.target.value })} className="field" /></label>
              <label><span className="mb-1 block text-sm font-medium">Category name</span><input required maxLength={100} value={categoryForm.name} onChange={(event) => setCategoryForm({ ...categoryForm, name: event.target.value })} className="field" /></label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setCategoryFormOpen(false)} className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button disabled={savingInventory} type="submit" className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"><Plus size={16} />{savingInventory ? "Creating..." : "Create category"}</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
