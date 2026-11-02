"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  closeCaisseSession,
  getActiveCaisseSession,
  openCaisseSession,
  type CaisseSession,
} from "../../src/lib/api/caisse";

function formatAmount(value: string | number) {
  return `${Number(value).toFixed(2)} MAD`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function CaissePage() {
  const [session, setSession] = useState<CaisseSession | null>(null);
  const [openingAmount, setOpeningAmount] = useState("");
  const [closingAmount, setClosingAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSession(await getActiveCaisseSession());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load the caisse session.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadSession);
  }, [loadSession]);

  async function handleOpen(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(openingAmount);
    if (!Number.isFinite(amount) || amount < 0) {
      setError("Enter a valid opening amount.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      setSession(await openCaisseSession(amount));
      setOpeningAmount("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to open the caisse session.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleClose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;

    const amount = Number(closingAmount);
    if (!Number.isFinite(amount) || amount < 0) {
      setError("Enter a valid closing amount.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await closeCaisseSession(session.id, amount);
      setSession(null);
      setClosingAmount("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to close the caisse session.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-900">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Caisse</h1>
            <p className="mt-1 text-slate-500">
              Open and close the current cash session.
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              session
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {session ? "Session open" : "No active session"}
          </span>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border bg-white p-6 text-slate-500">
            Loading session...
          </div>
        ) : session ? (
          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-slate-500">Session ID</p>
                <p className="text-xl font-semibold">#{session.id}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Opening balance</p>
                <p className="text-xl font-semibold">
                  {formatAmount(session.initial_amount)}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Opened</p>
                <p className="text-sm font-medium">{formatDate(session.start_time)}</p>
              </div>
            </div>

            <form onSubmit={handleClose} className="border-t pt-6">
              <label className="mb-2 block text-sm font-medium">
                Counted closing balance
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={closingAmount}
                  onChange={(event) => setClosingAmount(event.target.value)}
                  placeholder="2500.00"
                  className="rounded-lg border px-3 py-2"
                  required
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white disabled:opacity-50"
                >
                  {saving ? "Closing..." : "Close session"}
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Open a caisse session</h2>
            <p className="mt-1 text-slate-500">
              Enter the cash available at the start of the session.
            </p>
            <form onSubmit={handleOpen} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="number"
                min="0"
                step="0.01"
                value={openingAmount}
                onChange={(event) => setOpeningAmount(event.target.value)}
                placeholder="2000.00"
                className="rounded-lg border px-3 py-2"
                required
              />
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white disabled:opacity-50"
              >
                {saving ? "Opening..." : "Open session"}
              </button>
            </form>
          </section>
        )}
      </div>
    </main>
  );
}
