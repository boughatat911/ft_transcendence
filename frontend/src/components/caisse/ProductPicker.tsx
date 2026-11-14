'use client';

import { getProducts } from '@/lib/api/products';
import type { Product } from './types';
import { useEffect, useState, type FormEvent } from 'react';
type ProductPickerProps = {
    onAdd: (product: Product) => void;
};

export default function ProductPicker({ onAdd }: ProductPickerProps) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    useEffect(() => {
        let cancelled = false;

        async function loadProducts() {
            setLoading(true);
            setError(null);
            try {
                const result = await getProducts(search, page);

                if (!cancelled) {
                    setProducts(result.data);
                    setTotalPages(result.meta.total_pages);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(error instanceof Error ? error.message : 'Unable to load products.');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadProducts();

        return () => {
            cancelled = true;
        };
    }, [search, page]);
    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSearch(searchInput.trim());
        setPage(1);
    }
    // if (loading) {
    //     return <p>Loading products...</p>;
    // }

    // if (error) {
    //     return <p role="alert">{error}</p>;
    // }

    // if (products.length === 0) {
    //     return <p>No products available.</p>;
    // }

    return (
        <section>
            <h2>Products</h2>

            <form onSubmit={handleSearch} className="my-3 flex gap-2">
                <input
                    type="search"
                    aria-label="Search products"
                    placeholder="Product name or SKU"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    className="rounded border bg-white px-3 py-2"
                />

                <button type="submit" className="rounded border px-3 py-2">
                    Search
                </button>
            </form>

            {loading ? (
                <p>Loading products...</p>
            ) : error ? (
                <p role="alert">{error}</p>
            ) : products.length === 0 ? (
                <p>No products found.</p>
            ) : (
                <ul>
                    {products.map((product) => (
                        <li key={product.id}>
                            <h3>{product.name}</h3>
                            <p>SKU: {product.sku}</p>
                            <p>Price: {Number(product.selling_price).toFixed(2)} MAD</p>
                            <p>Stock: {product.stock_quantity}</p>

                            <button
                                type="button"
                                disabled={product.stock_quantity <= 0}
                                onClick={() => onAdd(product)}
                                className="rounded border px-3 py-1 disabled:opacity-40"
                            >
                                {product.stock_quantity > 0 ? 'Add' : 'Out of stock'}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {!loading && !error && totalPages > 0 && (
                <div className="mt-4 flex items-center gap-3">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((currentPage) => currentPage - 1)}
                        className="rounded border px-3 py-2 disabled:opacity-40"
                    >
                        Previous
                    </button>

                    <span>
                        Page {page} of {totalPages}
                    </span>

                    <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => setPage((currentPage) => currentPage + 1)}
                        className="rounded border px-3 py-2 disabled:opacity-40"
                    >
                        Next
                    </button>
                </div>
            )}
        </section>
    );
}
