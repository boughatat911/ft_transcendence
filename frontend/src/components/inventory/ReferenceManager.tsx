"use client";

import { useRef, useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import DeleteCategoryDialog from "./DeleteCategoryDialog";
import { createCategory } from "@/lib/api/inventory";
import type { Category } from "./types";
import {
  errorMessage,
  inputClass,
  Notice,
  panelClass,
  primaryClass,
} from "./ui";

export default function ReferenceManager({
  categories,
  onSaved,
  onDeleted,
}: {
  categories: Category[];
  onSaved: (message: string) => void;
  onDeleted: (category: Category) => void;
}) {
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const element = event.currentTarget;
    const name = String(new FormData(element).get("name") ?? "").trim();
    if (!name) {
      setError("Enter a category name.");
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      await createCategory(name);
      element.reset();
      onSaved("Category created.");
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <details className={panelClass}>
      <summary className="cursor-pointer font-semibold">
        Categories{" "}
        <span className="ml-2 text-xs font-normal text-slate-400">
          Organize your products
        </span>
      </summary>
      <div className="mt-5 space-y-4">
        {error && <Notice error>{error}</Notice>}
        <ul
          aria-label="Categories"
          className="flex max-h-40 flex-wrap gap-2 overflow-y-auto"
        >
          {categories.map((item) => (
            <li
              key={item.id}
              className="flex max-w-full items-center gap-2 rounded-lg bg-indigo-50 pl-3 pr-1 text-sm text-indigo-700"
            >
              <span className="min-w-0 break-words">{item.name}</span>
              <button
                type="button"
                aria-label={`Remove category ${item.name}`}
                title="Remove category"
                disabled={busy}
                onClick={() => setDeleting(item)}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:!bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:opacity-40"
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        {!categories.length && (
          <p className="text-sm text-slate-500">
            Categories help you filter and organize products.
          </p>
        )}
        <form onSubmit={submit}>
          <fieldset disabled={busy} className="max-w-md space-y-3">
            <legend className="sr-only">Add category</legend>
            <label className="block text-sm">
              Category name
              <input
                name="name"
                required
                maxLength={100}
                className={inputClass}
              />
            </label>
            <button className={primaryClass} disabled={busy}>
              Save category
            </button>
          </fieldset>
        </form>
      </div>
      {deleting && (
        <DeleteCategoryDialog
          category={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setDeleting(null);
            onDeleted(deleting);
          }}
        />
      )}
    </details>
  );
}
