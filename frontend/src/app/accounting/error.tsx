"use client";
export default function AccountingError({ reset }: { reset: () => void }) {
  return (
    <div role="alert">
      <p>Unable to load saved expenses. Check the backend connection.</p>
      <button onClick={reset}>Retry</button>
    </div>
  );
}
