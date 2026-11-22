import SettingsCard from "./SettingsCard";
import EmployeeAvatar, { type AvatarColor } from "@/components/sales/EmployeeAvatar";
import StatusBadge from "@/components/sales/StatusBadge";

export default function TeamSettings() {
  const employees: { name: string; role: string; email: string; color: AvatarColor; active: boolean }[] = [
    { name: "Sara B.", role: "Cashier / Sales", email: "sara@store.com", color: "green", active: true },
    { name: "Youssef K.", role: "Inventory Lead", email: "youssef@store.com", color: "sky", active: true },
    { name: "Imane R.", role: "Assistant Manager", email: "imane@store.com", color: "amber", active: true },
  ];

  return (
    <SettingsCard
      title="Employees & Permissions"
      subtitle="Manage store staff and cashier permissions"
      padded={false}
    >
      <div className="divide-y divide-slate-100">
        {employees.map((emp) => (
          <div
            key={emp.email}
            className="flex items-center justify-between px-[18px] py-3.5 hover:bg-slate-50/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <EmployeeAvatar name={emp.name} color={emp.color} />
              <div>
                <div className="text-[13.5px] font-semibold text-slate-800">
                  {emp.name}
                </div>
                <div className="text-xs text-slate-500">
                  {emp.role} · {emp.email}
                </div>
              </div>
            </div>
            <StatusBadge status="paid" label="Active" />
          </div>
        ))}
      </div>
    </SettingsCard>
  );
}
