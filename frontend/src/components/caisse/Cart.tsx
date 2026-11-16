import { Minus, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import type { CartItem } from './types';
import { buttonClass, money } from './ui';

type Props = {
    items: CartItem[];
    onQuantity: (id: number, quantity: number) => void;
    onRemove: (id: number) => void;
    onClear: () => void;
};
export default function Cart({ items, onQuantity, onRemove, onClear }: Props) {
    const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
    return (
        <section id="sale-cart" aria-labelledby="cart-title" className="scroll-mt-24">
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 id="cart-title" className="text-base font-semibold">
                    Current sale{' '}
                    <span className="ml-2 rounded-full bg-indigo-50 px-2 py-1 text-xs text-indigo-600">
                        {quantity} {quantity === 1 ? 'item' : 'items'}
                    </span>
                </h2>
                {items.length > 0 && (
                    <button
                        type="button"
                        className="min-h-11 text-sm text-slate-500 hover:text-rose-600"
                        onClick={onClear}
                    >
                        Clear cart
                    </button>
                )}
            </div>
            {items.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">
                    <ShoppingBasket aria-hidden="true" className="mx-auto mb-3 size-9 text-slate-300" />
                    <p className="font-medium">Your cart is empty</p>
                    <p className="mt-1 text-sm text-slate-500">Choose a product to start a sale.</p>
                </div>
            ) : (
                <ul className="divide-y divide-slate-100">
                    {items.map(({ product, quantity }) => (
                        <li key={product.id} className="space-y-3 py-4 first:pt-0">
                            <div className="flex justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="break-words font-medium">{product.name}</h3>
                                    <p className="mt-1 break-all text-xs text-slate-500">
                                        {product.sku} · {money(product.selling_price)} each
                                    </p>
                                </div>
                                <span className="shrink-0 text-sm font-semibold">
                                    {money((Math.round(Number(product.selling_price) * 100) * quantity) / 100)}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    aria-label={`Decrease ${product.name}`}
                                    disabled={quantity <= 1}
                                    onClick={() => onQuantity(product.id, quantity - 1)}
                                    className={`${buttonClass} !px-3`}
                                >
                                    <Minus aria-hidden="true" size={16} />
                                </button>
                                <span
                                    className="min-w-8 text-center tabular-nums"
                                    aria-label={`${product.name} quantity`}
                                >
                                    {quantity}
                                </span>
                                <button
                                    type="button"
                                    aria-label={`Increase ${product.name}`}
                                    disabled={quantity >= product.stock_quantity}
                                    onClick={() => onQuantity(product.id, quantity + 1)}
                                    className={`${buttonClass} !px-3`}
                                >
                                    <Plus aria-hidden="true" size={16} />
                                </button>
                                <button
                                    type="button"
                                    aria-label={`Remove ${product.name}`}
                                    onClick={() => onRemove(product.id)}
                                    className={`${buttonClass} ml-auto !px-3`}
                                >
                                    <Trash2 aria-hidden="true" size={16} />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
