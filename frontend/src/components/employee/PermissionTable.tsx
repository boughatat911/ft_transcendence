"use client";
import { useApiCall } from "@/lib/APICall";
import { useEffect, useState } from "react";


    type Role = "cachier" | "manager" | "accountant" | "seller";

    type Action = "view" | "create" | "edit" | "delete";


    type Permission = {
        section : string;
        view : boolean;
        create: boolean;
        edit: boolean;
        delete: boolean;
    };

    const role : Role[] = [
        "cachier",
        "manager",
        "accountant",
        "seller",
    ];

    const action : Action[] = [
        "create",
        "delete",
        "edit",
        "view",
    ]

    const section = [
        "Caisse",
        "sales",
        "Inventory",
        "expenses",
        "Employees",
        "analytics",
    ]

    function CreateDefaultPermission(): Permission[] {
        return section.map((section) => ({
            section,
            view: false,
            edit: false,
            delete: false,
            create: false,
        }));
    }

    export default function PermissionTable() {
        const [selectedRole, setSelectRole] = useState<Role>("cachier");
        const [permission, setPermission] = useState<Record<Role, Permission[]>>({
            cachier: CreateDefaultPermission(),
            manager: CreateDefaultPermission(),
            accountant: CreateDefaultPermission(),
            seller: CreateDefaultPermission(),
        });
        const [loading, setLoading] = useState(true);
        const [saving, setSaving] = useState(false);
        const [error, setError] = useState("");
        const [success, setsuccess] = useState("");


        const currentPermission = permission[selectedRole];

        const apiCall = useApiCall();
        
        useEffect(() => {
            const controller = new AbortController();
            async function fetchPermissions() {
                setLoading(true);
                setError("");
                setsuccess("");

                try {
                    const response = await apiCall(`http://localhost:5000/permissions/${selectedRole}`, {
                        method: "GET",
                        credentials: "include",
                        signal: controller.signal,
                    })

                    const data = await response.json();
                    if (!response.ok){
                        throw new Error (data.message || "Failed to fetch permission");
                    }

                    if (controller.signal.aborted) return;

                    setPermission((previous) => ({
                        ...previous,
                        [selectedRole]: data,
                    }));

                } catch(err){
                    if (controller.signal.aborted) return;
                    setError(err instanceof Error ? err.message : "something went wrong");
                }
                finally {
                    if (!controller.signal.aborted)
                        setLoading(false);
                }
            }
            fetchPermissions();
            return () => controller.abort();
        }, [selectedRole]);

        function togglePermission(
            section: string,
            action: Action,
        ) {
            setPermission((previous) => ({
                ...previous,
                [selectedRole]: previous[selectedRole].map(
                    (permission) => permission.section === section ? {
                        ...permission,
                        [action]: !permission[action],
                    }
                    : permission
                ),
            }))
        }

        async function handleSave() {
            if (loading || saving || error) return;

            setSaving(true);
            setError("");
            setsuccess("");
            
            try {
                
                const data = {
                    role: selectedRole,
                    permission: currentPermission,
                };

                console.log("Data to save:", data);

                const response = await apiCall("http://localhost:5000/permissions", {
                    method: "PUT",
                    headers: {
                        "Content-Type" : "application/json", 
                    },
                    credentials: "include",
                    body: JSON.stringify(data),
                })

                const result = await response.json();
                if (!response.ok) {
                    throw new Error(result.message || "Failed to save permission");
                }
                setsuccess("permission updated successfully");

            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong"
                );
            } finally {
                setSaving(false);
            }

            // console.log("permission to save:", data);
        }

        return (
            <section className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">

                    <div>
                        <h2 className="text-sm font-semibold text-slate-900">
                            Permission
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            what the{" "}
                            <span className="capitalize">
                                {selectedRole}
                            </span>{" "}
                            role can do
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                    <select
                        value={selectedRole}
                        disabled={saving}
                        onChange={(event) => setSelectRole(event.target.value as Role)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500"
                    >
                        {role.map((role) => (
                            <option key={role} value={role}>
                                {role.charAt(0).toUpperCase() + role.slice(1)}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || loading || !!error }
                        className="rounded-lg bg-[#5048E4] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>
                </div>
                </div>

                {error && (
                    <div className="mx-5 mt-4 rounded-lg border
                            border-red-200 bg-red-50 p-3
                            text-sm text-red-600">
                                {error}
                    </div>
                )}

                {success && (
                    <div className="mx-5 mt-4 rounded-lg border
                            border-green-200 bg-green-50 p-3
                            text-sm text-green-700">
                                {success}
                    </div>
                )}

                {loading && (
                    <div className="px-5 py-4 text-sm text-slate-500">
                        loading permissions...
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-sm">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                                    Section
                                </th>

                                {action.map((action) => (
                                    <th
                                        key={action}
                                        className="px-5 py-3 text-center text-xs font-semibold uppercase text-slate-500"
                                    >
                                        {action}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {currentPermission.map((permission) => (
                                <tr
                                    key={permission.section}
                                    className="transition hover:bg-slate-50"
                                >

                                    <td className="px-5 py-4 font-semibold text-slate-700 capitalize">
                                        {permission.section}
                                    </td>

                                    {action.map((action => (
                                        <td
                                            key={action}
                                            className="px-5 py-4 text-center"
                                        >

                                            <button
                                                type="button"
                                                role="switch"
                                                disabled={loading || saving || !!error}
                                                aria-checked={permission[action]}
                                                aria-label={`${permission.section} ${action}`}
                                                onClick={() => togglePermission(
                                                    permission.section,
                                                    action
                                                )}
                                                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                                                           permission[action]
                                                             ? "bg-[#5048E4]"
                                                             : "bg-slate-300"
                                                         }`}
                                            >

                                                <span
                                                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                                                              permission[action]
                                                                ? "translate-x-[18px]"
                                                                : "translate-x-[2px]"
                                                            }`}
                                                />

                                            </button>
                                        </td>
                                        
                                    )))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        )

    }