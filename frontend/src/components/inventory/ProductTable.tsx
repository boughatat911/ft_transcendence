
import { Pencil, Trash2, PackageOpen } from "lucide-react";
import type { Product } from "../../types/product";

interface ProductTableProps {
  products: Product[];
  selectedIds: number[];
  onSelectionChange: (ids: number[]) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

function getStockStatus(product: Product) {
  if (product.stock === 0) return "Out of stock";
  if (product.stock <= product.minStock) return "Low stock";
  return "In stock";
}

const statusStyles = {
  "In stock": "bg-emerald-50 text-emerald-700",
  "Low stock": "bg-amber-50 text-amber-700",
  "Out of stock": "bg-red-50 text-red-700",
};

export default function ProductTable({
  products,
  selectedIds,
  onSelectionChange,
  onEdit,
  onDelete,
}: ProductTableProps) {
  if (products.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <PackageOpen
          size={36}
          className="mx-auto mb-3 text-slate-400"
        />
        <h3 className="font-semibold text-slate-900">
          No products found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  const allSelected = products.every((product) => selectedIds.includes(product.id));

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-5 py-4">
              <input
                type="checkbox"
                aria-label="Select all visible products"
                checked={allSelected}
                onChange={(event) => {
                  const visibleIds = products.map((product) => product.id);
                  onSelectionChange(
                    event.target.checked
                      ? [...new Set([...selectedIds, ...visibleIds])]
                      : selectedIds.filter((id) => !visibleIds.includes(id)),
                  );
                }}
              />
            </th>
            <th className="px-5 py-4">Product</th>
            <th className="px-4 py-4">SKU</th>
            <th className="px-4 py-4">Category</th>
            <th className="px-4 py-4 text-right">Purchase</th>
            <th className="px-4 py-4 text-right">Selling</th>
            <th className="px-4 py-4 text-right">Stock</th>
            <th className="px-4 py-4">Status</th>
            <th className="px-4 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {products.map((product) => {
            const status = getStockStatus(product);

            return (
              <tr
                key={product.id}
                className="hover:bg-slate-50"
              >
                <td className="px-5 py-4">
                  <input
                    type="checkbox"
                    aria-label={`Select ${product.name}`}
                    checked={selectedIds.includes(product.id)}
                    onChange={(event) =>
                      onSelectionChange(
                        event.target.checked
                          ? [...selectedIds, product.id]
                          : selectedIds.filter((id) => id !== product.id),
                      )
                    }
                  />
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-800">
                    {product.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {product.description || "No description"}
                  </p>
                </td>

                <td className="px-4 py-4 text-slate-500">
                  {product.sku}
                </td>

                <td className="px-4 py-4">
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                    {product.category}
                  </span>
                </td>

                <td className="px-4 py-4 text-right">
                  {product.purchasePrice.toLocaleString()} MAD
                </td>

                <td className="px-4 py-4 text-right font-semibold">
                  {product.sellingPrice.toLocaleString()} MAD
                </td>

                <td
                  className={`px-4 py-4 text-right font-semibold ${
                    status === "Out of stock"
                      ? "text-red-600"
                      : status === "Low stock"
                        ? "text-amber-600"
                        : "text-slate-800"
                  }`}
                >
                  {product.stock}
                </td>

                <td className="px-4 py-4">
                  <span
                    className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}
                  >
                    {status}
                  </span>
                </td>

                <td className="px-4 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      aria-label={`Edit ${product.name}`}
                      title="Edit product"
                      onClick={() => onEdit(product)}
                      className="rounded-md border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${product.name}`}
                      title="Delete product"
                      onClick={() => onDelete(product)}
                      className="rounded-md border border-slate-200 p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
