export function Range({ stock, maxStock }: { stock: number; maxStock: number }) {
    const percentage = maxStock > 0
        ? Math.min(Math.max((stock / maxStock) * 100, 0), 100)
        : 0;

    const color =
        percentage <= 30 ? "bg-red-500" :
            percentage <= 70 ? "bg-amber-400" :
                "bg-green-500";

    return (
        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
                className={`h-full rounded-full transition-all duration-300 ${color}`}
                style={{ width: `${percentage}%` }}
            />
        </div>
    );
}