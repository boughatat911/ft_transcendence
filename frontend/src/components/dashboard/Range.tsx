export function Range({ stock, maxStock }: { stock: number; maxStock: number }) {
    const percentage = maxStock > 0
        ? Math.min(Math.max((stock / maxStock) * 100, 0), 100)
        : 0;

    const color =
        percentage <= 50 ? "bg-red-500" :
            "bg-yellow-400";

    return (
        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
                className={`h-full rounded-full transition-all duration-300 ${color}`}
                style={{ width: `${percentage}%` }}
            />
        </div>
    );
}