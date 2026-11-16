"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import PageHead from "@/components/ui/PageHead";
import { getAllProducts } from "@/lib/api/products";
import {
  createPurchase,
  createSupplier,
  getPurchases,
  getSuppliers,
  type PurchaseRecord,
  type Supplier,
} from "@/lib/api/purchases";
import type { Product } from "@/components/caisse/types";

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [supplierName, setSupplierName] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [lines, setLines] = useState([
    { product_id: "", quantity: "1", unit_price: "" },
  ]);
  const load = useCallback(async () => {
    try {
      const [orders, supplierRows, productRows] = await Promise.all([
        getPurchases(),
        getSuppliers(),
        getAllProducts(),
      ]);
      setError("");
      setPurchases(orders);
      setSuppliers(supplierRows);
      setProducts(productRows);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to load purchases",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    let cancelled = false;
    Promise.all([getPurchases(), getSuppliers(), getAllProducts()])
      .then(([orders, supplierRows, productRows]) => {
        if (cancelled) return;
        setPurchases(orders);
        setSuppliers(supplierRows);
        setProducts(productRows);
      })
      .catch((error) => {
        if (!cancelled) setError(error.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function addSupplier(event: FormEvent) {
    event.preventDefault();
    if (saving || !supplierName.trim()) return;
    setSaving(true);
    setError("");
    try {
      const supplier = await createSupplier(supplierName.trim());
      setSuppliers((current) => [...current, supplier]);
      setSupplierId(String(supplier.id));
      setSupplierName("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to save supplier",
      );
    } finally {
      setSaving(false);
    }
  }

  async function receive(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await createPurchase({
        supplier_id: Number(supplierId),
        items: lines.map((line) => ({
          product_id: Number(line.product_id),
          quantity: Number(line.quantity),
          unit_price: Number(line.unit_price),
        })),
      });
      setLines([{ product_id: "", quantity: "1", unit_price: "" }]);
      await load();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to record purchase",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHead
        title="Purchases"
        subtitle="Supplier orders and received stock."
      >
        <button disabled={loading || saving} onClick={load}>
          Refresh
        </button>
      </PageHead>
      {error && <p role="alert">{error}</p>}
      {loading && <p role="status">Loading purchases...</p>}
      <form onSubmit={addSupplier} className="rounded-xl border bg-white p-5">
        <fieldset disabled={saving} className="flex flex-wrap gap-3">
          <label>
            Supplier name{" "}
            <input
              required
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              className="rounded border p-2"
            />
          </label>
          <button
            type="submit"
            className="rounded bg-indigo-600 p-2 text-white"
          >
            Add supplier
          </button>
        </fieldset>
      </form>
      <form onSubmit={receive} className="rounded-xl border bg-white p-5">
        <fieldset disabled={saving || loading} className="space-y-4">
          <h2 className="font-semibold">Receive a purchase</h2>
          <p>Recording received goods increases product stock.</p>
          <label>
            Supplier{" "}
            <select
              required
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="rounded border p-2"
            >
              <option value="">Choose supplier</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </label>
          {lines.map((line, index) => (
            <div key={index} className="flex flex-wrap gap-3">
              <label>
                Product{" "}
                <select
                  required
                  value={line.product_id}
                  onChange={(e) =>
                    setLines((current) =>
                      current.map((row, i) =>
                        i === index
                          ? { ...row, product_id: e.target.value }
                          : row,
                      ),
                    )
                  }
                  className="rounded border p-2"
                >
                  <option value="">Choose product</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Quantity{" "}
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={line.quantity}
                  onChange={(e) =>
                    setLines((current) =>
                      current.map((row, i) =>
                        i === index
                          ? { ...row, quantity: e.target.value }
                          : row,
                      ),
                    )
                  }
                  className="w-24 rounded border p-2"
                />
              </label>
              <label>
                Unit cost (MAD){" "}
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.unit_price}
                  onChange={(e) =>
                    setLines((current) =>
                      current.map((row, i) =>
                        i === index
                          ? { ...row, unit_price: e.target.value }
                          : row,
                      ),
                    )
                  }
                  className="w-28 rounded border p-2"
                />
              </label>
              {lines.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLines((current) => current.filter((_, i) => i !== index))
                  }
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setLines((current) => [
                ...current,
                { product_id: "", quantity: "1", unit_price: "" },
              ])
            }
          >
            Add line
          </button>
          <button
            type="submit"
            className="ml-4 rounded bg-indigo-600 p-2 text-white"
          >
            {saving ? "Saving..." : "Record received purchase"}
          </button>
        </fieldset>
      </form>
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="p-3">Purchase</th>
              <th>Supplier</th>
              <th>Date</th>
              <th>Status</th>
              <th>Total (MAD)</th>
              <th>Items</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((purchase) => (
              <tr key={purchase.id} className="border-t">
                <td className="p-3">#{purchase.id}</td>
                <td>{purchase.supplier.name}</td>
                <td>{new Date(purchase.created_at).toLocaleDateString()}</td>
                <td>{purchase.status}</td>
                <td>
                  {purchase.items.reduce(
                    (total, item) =>
                      total +
                      Math.round(Number(item.unit_price) * 100) * item.quantity,
                    0,
                  ) / 100}
                </td>
                <td>
                  <details>
                    <summary>{purchase.items.length} lines</summary>
                    {purchase.items.map((item) => (
                      <p key={item.id}>
                        {item.product.name} × {item.quantity} —{" "}
                        {item.unit_price} MAD each
                      </p>
                    ))}
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && purchases.length === 0 && (
          <p className="p-4">No purchases recorded.</p>
        )}
      </div>
    </div>
  );
}
