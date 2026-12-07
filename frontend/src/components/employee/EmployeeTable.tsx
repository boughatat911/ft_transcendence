"use client";

import { AuthContext } from "@/contexts/AuthContext";
import { useApiCall } from "@/lib/APICall";
import { Employee } from "@/types/employee";
import { Trash, Trash2, User } from "lucide-react";
import Link from "next/link";
import { useContext, useEffect, useMemo, useState } from "react"
import { number } from "zod";
import ConfirmDialog from "@/components/ui/ConfirmDialog";


// const { user } = useContext(AuthContext);
// const isAdmin = user.role === "admin";

type Filter = "All" | "Active" | "Suspended";

export default function EmployeeTable() {

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [removeTarget, setRemoveTarget] = useState<Employee | null>(null);

  const apiCall = useApiCall();

  useEffect(() => {
    async function fetchEmployees() {
      try {
        const response = await apiCall("/api/employee", {
          method: "GET",
          credentials: "include"
        });

        console.log("Employee response status:", response.status);

        if (!response.ok) {
          throw new Error("failed to fetch employee");
        }

        const data: Employee[] = await response.json();
        setEmployees(data);

      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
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
    return <p>Loading employees...</p>
  }

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  async function removeEmployee(employeeId: number) {
    setDeletingId(employeeId);
    setDeleteError("");

    try {
      const response = await apiCall(`http://localhost:5000/employee/${employeeId}`, {
        method: "DELETE",
        credentials: "include"
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data.message || "failed to remove an employee");
      }

      setEmployees((prevEmployees) =>
        prevEmployees.filter((employee) => employee.id !== employeeId)
      );

    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setDeletingId(null);
    }
  }

  return (

    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5">
        <h2 className="text-sm font-semibold text-slate-900">
          Team
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {employees.length} members
        </p>
      </div>

      {deleteError && (
        <div className="mx-5 my-3 rounded-lg border
                border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {deleteError}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-5 py-3">Employee</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">status</th>
              <th className="px-5 py-3 text-right">actions</th>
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
                          alt="Profile picture"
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
                    className="ounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600"
                  >
                    {employee.role}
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
                    {employee.isOnline ? "Online" : "Offline"}
                  </span>
                </td>

                <td className="px-5 py-3 text-right">
                  {employee.role !== "ADMIN" && (
                    <button
                      type="button"
                      title="Remove employee"
                      aria-label={`Remove ${employee.FullName}`}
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
                        ? "Removing ..." : "Remove"}
                    </button>
                  )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>

        {employees.length === 0 && (
          <p className="p-8 text-center text-slate-500">
            No employee found.
          </p>
        )}
      </div>

      <ConfirmDialog
        open={!!removeTarget}
        title="Remove employee"
        description={<>Are you sure you want to remove <strong>{removeTarget?.FullName}</strong>? This action cannot be undone.</>}
        confirmLabel="Remove"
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