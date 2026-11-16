"use client";

import { useEffect, useState } from "react";
import OpenSessionForm from "./OpenSessionForm";
import { pendingSale, retryPendingSale } from "@/lib/api/sales";
import { getActiveSession } from "@/lib/api/caisse";
import CloseSessionForm from "./CloseSessionForm";
import ProductPicker from "./ProductPicker";
import PaymentForm from "./PaymentForm";
import type { CaisseSession, Product, CartItem, SaleResult } from "./types";

export default function CaisseClient() {
  const [session, setSession] = useState<CaisseSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const subtotalCents = cart.reduce((total, item) => {
    const priceCents = Math.round(Number(item.product.selling_price) * 100);

    return total + priceCents * item.quantity;
  }, 0);
  const [lastSale, setLastSale] = useState<SaleResult | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [paymentPending, setPaymentPending] = useState(false);

  async function refreshSession() {
    try {
      setSession(await getActiveSession());
      setRefreshError(null);
    } catch {
      setRefreshError("The session balance could not be refreshed.");
    }
  }

  async function retryPayment() {
    setIsPaying(true);
    try {
      await handlePaymentSuccess(await retryPendingSale());
    } catch (error) {
      setRefreshError(
        error instanceof Error ? error.message : "Unable to confirm payment.",
      );
    } finally {
      setPaymentPending(Boolean(pendingSale()));
      setIsPaying(false);
    }
  }

  function handleSessionClosed(closedSession: CaisseSession) {
    setSession(closedSession);
    setCart([]);
    setLastSale(null);
  }
  function handleRemoveProduct(productId: number) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.product.id !== productId),
    );
  }
  function handleQuantityChange(productId: number, quantity: number) {
    setCart((currentCart) =>
      currentCart.map((item) => {
        if (item.product.id !== productId) {
          return item;
        }

        if (
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > item.product.stock_quantity
        ) {
          return item;
        }

        return { ...item, quantity };
      }),
    );
  }
  async function handlePaymentSuccess(sale: SaleResult) {
    setRefreshError(null);
    setPaymentPending(false);
    setLastSale(sale);
    setCart([]);

    try {
      const activeSession = await getActiveSession();
      setSession(activeSession);
    } catch {
      setRefreshError(
        "Sale completed, but the balance could not be refreshed.",
      );
    }
  }
  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const activeSession = await getActiveSession();

        if (!cancelled) {
          setPaymentPending(Boolean(pendingSale()));
          setSession(activeSession);
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load the caisse session.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadSession();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p>Loading caisse...</p>;
  }

  if (error) {
    return (
      <div>
        <p role="alert">{error}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  const recovery = paymentPending && (
    <div role="alert">
      <p>A payment needs confirmation before another sale can start.</p>
      <button type="button" disabled={isPaying} onClick={retryPayment}>
        Retry payment
      </button>
      {refreshError && <p>{refreshError}</p>}
    </div>
  );

  if (!session) {
    return (
      <>
        {recovery}
        {lastSale && (
          <p role="status">
            Sale completed: {lastSale.receipt_number}. Change:{" "}
            {lastSale.change.toFixed(2)} MAD.
          </p>
        )}
        {!paymentPending && <OpenSessionForm onOpened={setSession} />}
      </>
    );
  }
  if (!session.is_active) {
    return (
      <div>
        <h1>Session closed</h1>

        <p>
          Expected balance: {Number(session.expected_balance).toFixed(2)} MAD
        </p>

        <p>Counted cash: {Number(session.closing_balance).toFixed(2)} MAD</p>

        <p>Difference: {Number(session.difference).toFixed(2)} MAD</p>

        <button type="button" onClick={() => setSession(null)}>
          Continue
        </button>
      </div>
    );
  }
  function handleAddProduct(product: Product) {
    if (product.stock_quantity <= 0) return;

    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.product.id === product.id,
      );

      if (!existingItem) {
        return [...currentCart, { product, quantity: 1 }];
      }

      if (existingItem.quantity >= product.stock_quantity) {
        return currentCart;
      }

      return currentCart.map((item) =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      );
    });
  }
  return (
    <div>
      <h1>Caisse</h1>
      <p>Session #{session.id}</p>
      <p>Opening balance: {Number(session.opening_balance).toFixed(2)} MAD</p>
      <p>Expected balance: {Number(session.expected_balance).toFixed(2)} MAD</p>
      {recovery}
      {refreshError && !paymentPending && (
        <div role="alert">
          <p>{refreshError}</p>
          <button type="button" onClick={refreshSession}>
            Refresh balance
          </button>
        </div>
      )}
      <fieldset disabled={isPaying || paymentPending}>
        <section>
          <h2>Cart</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <ul>
              {cart.map((item) => (
                // <li key={item.product.id}>
                //   {item.product.name} — Quantity: {item.quantity}
                // </li>
                // 		<li key={item.product.id}>
                //   {item.product.name} — Quantity: {item.quantity}

                //   <button
                //     type="button"
                //     onClick={() => handleRemoveProduct(item.product.id)}
                //     className="ml-3 rounded border px-2 py-1"
                //   >
                //     Remove
                //   </button>
                // </li>
                <li key={item.product.id}>
                  <span>{item.product.name}</span>

                  <button
                    type="button"
                    disabled={item.quantity <= 1}
                    onClick={() =>
                      handleQuantityChange(item.product.id, item.quantity - 1)
                    }
                    className="ml-3 rounded border px-2 py-1 disabled:opacity-40"
                  >
                    −
                  </button>

                  <span className="mx-2">{item.quantity}</span>

                  <button
                    type="button"
                    disabled={item.quantity >= item.product.stock_quantity}
                    onClick={() =>
                      handleQuantityChange(item.product.id, item.quantity + 1)
                    }
                    className="rounded border px-2 py-1 disabled:opacity-40"
                  >
                    +
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveProduct(item.product.id)}
                    className="ml-3 rounded border px-2 py-1"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 font-semibold">
            Subtotal: {(subtotalCents / 100).toFixed(2)} MAD
          </p>
        </section>
        {cart.length > 0 && (
          <PaymentForm
            sessionId={session.id}
            items={cart}
            totalCents={subtotalCents}
            onPaid={handlePaymentSuccess}
            onPayingChange={(paying) => {
              setIsPaying(paying);
              if (!paying) setPaymentPending(Boolean(pendingSale()));
            }}
          />
        )}

        {lastSale && (
          <div role="status">
            <p>Sale completed: {lastSale.receipt_number}</p>
            <p>Total: {lastSale.total.toFixed(2)} MAD</p>
            <p>Change: {lastSale.change.toFixed(2)} MAD</p>
          </div>
        )}
        <ProductPicker
          key={lastSale?.id ?? "initial"}
          onAdd={handleAddProduct}
        />

        <CloseSessionForm
          sessionId={session.id}
          onClosed={handleSessionClosed}
        />
        {isPaying && <p role="status">Saving payment...</p>}
      </fieldset>
    </div>
  );
}
