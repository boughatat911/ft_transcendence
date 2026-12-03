
import { EmptyStateProps } from "@/types/dashboard";
import Link from "next/link";

export default function EmptyState({
    icon: Icon,
    title,
    description,
    actionLabel,
    href,
}: EmptyStateProps) {
    return (
        <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100">
                <Icon size={30} className="text-indigo-600" />
            </div>

            <h3 className="text-base font-semibold text-gray-800">
                {title}
            </h3>

            <p className="max-w-sm text-sm text-gray-500">
                {description}
            </p>

            {actionLabel && (
                <Link
                    href={href ? href : "#"}
                    className="mt-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                >
                    {actionLabel}
                </Link>
            )}
        </div>
    );
}
