import { ArrowLeft, ShieldAlert } from "lucide-react";
import Link from "next/link";




export default function AccessDenied({
    message = "You don't have permission to access this section."
}) {

    return (
        <div className="flex flex-col items-center justify-center
                        rounded-xl border border-gray-200 h-full  max-h-[calc(100vh-140px)] bg-white
                        px-6 py-16 text-center">
            <div className="mb-5 flex h-16 w-16 items-center
                            justify-center rounded-full bg-indigo-50">
                <ShieldAlert
                    size={32}
                    className="text-[#5048E4]"
                />

            </div>
            <h2 className="text-xl font-semibold text-gray-900">
                Access restricted
            </h2>

            <p className="mt-3 max-w-md text-sm text-gray-500">
                {message}
            </p>

            <p className="mt-2 text-sm text-gray-400">
                Contact your administrator for more information.
            </p>

            <span
                className="mt-6 flex items-center gap-2 rounded-lg
                        px-5 py-3 text-sm font-medium
                       text-grey-500 "
            >
                Thanks for your corporation.
            </span>

        </div>
    )
}