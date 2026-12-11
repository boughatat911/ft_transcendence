"use client";
import { useApiCall } from "@/lib/APICall";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { useTranslation } from "@/i18n/TranslationContext";

type Role = "cachier" | "manager" | "accountant";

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
    "accounting",
]

type TranslateFn = (key: string) => string;

function roleLabel(role: Role, t: TranslateFn): string {
    switch (role) {
        case "cachier": return t("employees.cashier");
        case "manager": return t("super.managerRole");
        case "accountant": return t("employees.accountant");
    }
}

function sectionLabel(section: string, t: TranslateFn): string {
    switch (section.toLowerCase()) {
        case "caisse": return t("nav.caisse");
        case "sales": return t("nav.salesOrders");
        case "inventory": return t("nav.inventory");
        case "expenses": return t("nav.expenses");
        case "accounting": return t("nav.accounting");
        default: return section;
    }
}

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
    const { t } = useTranslation();
    const [selectedRole, setSelectRole] = useState<Role>("cachier");
    const [permission, setPermission] = useState<Record<Role, Permission[]>>({
        cachier: CreateDefaultPermission(),
        manager: CreateDefaultPermission(),
        accountant: CreateDefaultPermission(),
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const { toast } = useToast();
    const savedSnapshot = useRef<string>("");


    const currentPermission = permission[selectedRole];

    const apiCall = useApiCall();
    
    useEffect(() => {
        const controller = new AbortController();
        async function fetchPermissions() {
            setLoading(true);
            setError("");

            try {
                const response = await apiCall(`/api/permissions/${selectedRole}`, {
                    method: "GET",
                    credentials: "include",
                    signal: controller.signal,
                })

                const data = await response.json();
                if (!response.ok){
                    throw new Error (data.message || t("empExp.failedFetchPermission"));
                }

                if (controller.signal.aborted) return;

                setPermission((previous) => ({
                    ...previous,
                    [selectedRole]: data,
                }));
                savedSnapshot.current = JSON.stringify(data);

            } catch(err){
                if (controller.signal.aborted) return;
                setError(err instanceof Error ? err.message : t("misc.somethingWentWrong"));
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

        if (JSON.stringify(currentPermission) === savedSnapshot.current) {
            toast(t("empExp.noChangesToSave"), "error");
            return;
        }

        setSaving(true);
        setError("");

        try {
            const data = {
                role: selectedRole,
                permission: currentPermission,
            };

            const response = await apiCall("/api/permissions", {
                method: "PUT",
                headers: {
                    "Content-Type" : "application/json",
                },
                credentials: "include",
                body: JSON.stringify(data),
            })

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || t("empExp.failedSavePermission"));
            }
            savedSnapshot.current = JSON.stringify(currentPermission);
            toast(t("empExp.permissionsUpdated"), "success");

        } catch (err) {
            toast(
                err instanceof Error ? err.message : t("misc.somethingWentWrong"),
                "error"
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">

                <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                        {t("empExp.permissionTitle")}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                        {t("empExp.permissionSubtitle", { role: roleLabel(selectedRole, t) })}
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
                            {roleLabel(role, t)}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving || loading || !!error }
                    className="rounded-lg bg-[#5048E4] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
                >
                    {saving ? t("empExp.saving") : t("empExp.saveChanges")}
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

            {loading && (
                <div className="px-5 py-4 text-sm text-slate-500">
                    {t("empExp.loadingPermissions")}
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-sm">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-500">
                                {t("empExp.sectionHeader")}
                            </th>

                            {action.map((action) => (
                                <th
                                    key={action}
                                    className="px-5 py-3 text-center text-xs font-semibold uppercase text-slate-500"
                                >
                                    {t(`empExp.action${action.charAt(0).toUpperCase() + action.slice(1)}` as `empExp.action${string}`)}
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
                                    {sectionLabel(permission.section, t)}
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
                                            aria-label={`${sectionLabel(permission.section, t)} ${t(`empExp.action${action.charAt(0).toUpperCase() + action.slice(1)}` as `empExp.action${string}`)}`}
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