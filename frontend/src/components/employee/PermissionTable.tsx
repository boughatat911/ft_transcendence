"use client";
import { useState } from "react";


    type Role = "cashier" | "manager" | "accountant" | "seller";

    type Action = "view" | "create" | "edit" | "delete";


    type Permission = {
        section : string;
        view : boolean;
        create: boolean;
        edit: boolean;
        delete: boolean;
    };

    const role : Role[] = [
        "cashier",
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
        const [selectedRole, setSelectRole] = useState<Role>("cashier");
        const [permission, setPermission] = useState<Record<Role, Permission[]>>({
            cashier: CreateDefaultPermission(),
            manager: CreateDefaultPermission(),
            accountant: CreateDefaultPermission(),
            seller: CreateDefaultPermission(),
        });

        const currentPermission = permission[selectedRole];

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

        function handleSave() {
            const data = {
                role: selectedRole,
                permission: currentPermission,
            };

            console.log("permission to save:", data);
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
                        className="rounded-lg bg-[#5048E4] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
                    >
                        save changes
                    </button>
                </div>
                </div>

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

                                    <td className="px-5 py-4 font-semibold text-slate-700">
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