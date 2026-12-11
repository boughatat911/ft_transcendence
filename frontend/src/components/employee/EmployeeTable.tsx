"use client";

import { AuthContext } from "@/contexts/AuthContext";
import { useApiCall } from "@/lib/APICall";
import { Employee } from "@/types/employee";
import { Trash, Trash2, User } from "lucide-react";
import Link from "next/link";
import { useContext, useEffect, useMemo, useState } from "react"
import { number } from "zod";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import { useTranslation } from "@/i18n/TranslationContext";


// const { user } = useContext(AuthContext);
// const isAdmin = user.role === "admin";

type Filter = "All" | "Active" | "Suspended";

export default function EmployeeTable() {
  const { t } = useTranslation();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [removeTarget, setRemoveTarget] = useState<Employee | null>(null);
  const { toast } = useToast();

  const apiCall = useApiCall();

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const response = await apiCall("/api/employee", {
          method: "GET",
          credentials: "include"
        });

        if (!response.ok) {
          throw new Error("failed to fetch employee");
        }

        const data: Employee[] = await response.json();
        setEmployees(data);

      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
        toast(t("empExp.couldNotLoadEmployees"), "error");
      } finally {
        setLoading(false);
      }
    }
    fetchEmployees();

    const interval = setInterval(() => {
      fetchEmployees();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <p>{t("empExp.loadingEmployees")}</p>
  }

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  async function removeEmployee(employeeId: number) {

    setDeletingId(employeeId);

    try {
      const response = await apiCall(`/api/employee/${employeeId}`, {
        method: "DELETE",
        credentials: "include"
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data?.message || "failed to remove an employee");
      }

      setEmployees((prevEmployees) =>
        prevEmployees.filter((employee) => employee.id !== employeeId)
      );
      toast(t("empExp.employeeRemoved"), "success");

    } catch (err) {
      toast(err instanceof Error ? err.message : t("empExp.couldNotRemoveEmployee"), "error");
    } finally {
      setDeletingId(null);
    }
  }

  return (

    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5">
        <h2 className="text-sm font-semibold text-slate-900">
          {t("empExp.team")}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {t("empExp.membersCount", { count: employees.length })}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-3">{t("empExp.tableEmployee")}</th>
              <th className="px-5 py-3">{t("empExp.tableRole")}</th>
              <th className="px-5 py-3">{t("empExp.tableEmail")}</th>
              <th className="px-5 py-3">{t("empExp.tableStatus")}</th>
              <th className="px-5 py-3 text-right">{t("empExp.tableActions")}</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {employees.map((employee) => (
              <tr key={employee.id}>
                {/* Employee */}
                <td className="px-5 py-4 ">
                  <Link
                    key={employee.id}
                    href={`/otheprofile?id=${employee.id}`}
                    className="flex items-center gap-2 font-medium hover:cursor-pointer"
                  >
                    <div className="size-9 shrink-0 overflow-hidden rounded-full bg-indigo-600">
                      {employee.profile_picture ? (
                        <img
                          src={employee.profile_picture}
                          alt={t("misc.profilePicture")}
                          className="size-full object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-sm text-white">
                          <User size={20} />
                        </div>
                      )}
                    </div>

                    <span>
                      {employee.FullName.split(" ").map((item) =>
                        item.at(0)?.toUpperCase() + item.slice(1).toLowerCase()
                      ).join(" ")}
                    </span>
                  </Link>
                </td>


                {/* Role */}
                <td className="px-5 py-4">
                  <span
                    className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600"
                  >
                    {(() => { switch ((employee.role ?? "").toLowerCase()) { case "admin": return t("employees.admin"); case "manager": return t("super.managerRole"); case "cachier": case "cashier": return t("employees.cashier"); case "accountant": return t("employees.accountant"); case "super_admin": return t("super.superAdmin"); default: return employee.role; } })()}
                  </span>
                </td>


                {/* Email */}
                <td className="px-5 py-4 text-xs text-slate-500">
                  {employee.email}
                </td>

                {/* Status */}
                <td className="px-5 py-4 text-slate-500">
                  <span
                    className={`inline-flex items-center gap-2
                          rounded-full px-3 py-1 text-xs font-medium
                          ${employee.isOnline ? "bg-green-50 text-green-700"
                        : "bg-slate-100 text-slate-500"
                      }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${employee.isOnline
                        ? "bg-green-500"
                        : "bg-slate-400"
                        }`}
                    />
                    {employee.isOnline ? t("employees.currentlyActive") : t("employees.currentlyOffline")}
                  </span>
                </td>

                <td className="px-5 py-3 text-right">
                  {employee.role !== "admin" && (
                    <button
                      type="button"
                      title={t("misc.removeEmployee")}
                      aria-label={t("misc.removeEmployeeNamed", { name: employee.FullName })}
                      disabled={deletingId !== null}
                      onClick={() => setRemoveTarget(employee)}
                      className="inline-flex items-center gap-2
                      rounded-lg px-3 py-2 text-sm font-medium
                      text-red-600 transition
                      hover:bg-red-50
                      disabled:cursor-not-allowed
                      disabled:opacity-50"
                    >

                      <Trash2 size={16} />

                      {deletingId === employee.id
                        ? t("common.deleting") : t("common.remove")}
                    </button>
                  )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>

        {employees.length === 0 && (
          <p className="p-8 text-center text-slate-500">
            {t("empExp.noEmployeeFound")}
          </p>
        )}
      </div>

      <ConfirmDialog
        open={!!removeTarget}
        title={t("empExp.removeEmployeeTitle")}
        description={<>{t("empExp.removeEmployeeDesc", { name: removeTarget?.FullName || "" })}</>}
        confirmLabel={t("empExp.removeConfirm")}
        tone="red"
        onConfirm={() => {
          if (removeTarget) {
            removeEmployee(removeTarget.id);
            setRemoveTarget(null);
          }
        }}
        onCancel={() => setRemoveTarget(null)}
      />
    </section>
  )
}