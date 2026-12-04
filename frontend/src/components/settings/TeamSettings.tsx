import Link from "next/link";
import { Users } from "lucide-react";
import SettingsCard from "./SettingsCard";

export default function TeamSettings() {
  return (
    <div>
      <Link href="/employees" className="group block">
        <SettingsCard
          title="Employees & Permissions"
          subtitle="Manage store staff and cashier permissions"
          padded={false}
        >
          <p className="flex flex-col items-center gap-3 p-12 text-sm text-slate-500 transition-colors group-hover:text-indigo-600">
            <Users
              aria-hidden="true"
              strokeWidth={1.8}
              className="h-10 w-10 animate-[float_2s_ease-in-out_infinite] motion-reduce:animate-none"
            />
            Click here to manage Employees & Permissions
          </p>
        </SettingsCard>
      </Link>
    </div>
  );
}
