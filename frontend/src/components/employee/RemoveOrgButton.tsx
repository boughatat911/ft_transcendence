import { useApiCall } from "@/lib/APICall"
import { useContext, useState } from "react";
import ConfirmDialog from "../ui/ConfirmDialog";
import { AuthContext } from "@/contexts/AuthContext";
import { useTranslation } from "@/i18n/TranslationContext";


type DeletableOrganization = {
    id: number,
    organization_name: string | null;
};

export default function RemoveOrgButton() {

    const apiCall = useApiCall();
    const {setHasOrg} = useContext(AuthContext);
    const { t } = useTranslation();

    const [organization, setOrganization] = useState<DeletableOrganization | null>(null);
    const [checking, setchecking] = useState(false);
    const [removing, setRemoving] = useState(false);
    const [error, setError] = useState("");

    async function checkOrganization () {
        if (checking || removing) return;

        setchecking(true);
        setError("");

        try {
            const response = await apiCall("/api/organization/deletable", {
                method: "GET",
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error(t("empExp.couldNotCheckRemove"));
            }

            const data: {organization: DeletableOrganization | null} = await response.json();

            if (!data.organization) {
                setError(t("empExp.onlyOwnerCanRemove"));
                return;
            }

            setOrganization(data.organization);
        } catch(err) {
            setError (err instanceof Error ? err.message : t("empExp.couldNotCheckRemove"));
        } finally {
            setchecking(false);
        }
    }

    async function removeOrganization() {
        if (!organization || removing) return;

        setRemoving(true);
        setError("");

        try {
            const response = await apiCall(`/api/organization/${organization.id}`, {
                method: "DELETE",
                credentials: "include",
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null)
                const message = Array.isArray(data?.message)
                ? data.message.join(", ") : data?.message

                throw new Error(message || t("empExp.couldNotRemoveOrg"));
            }
        } catch(err) {
            setError(
                err instanceof Error ? err.message : t("empExp.couldNotRemoveOrg")
            );
            return;
        } finally {
            setRemoving(false);
        }

        setOrganization(null);
        // window.location.reload();
        setHasOrg(false);
    }

    function cancelRemoval() {
        if (removing) return;

        setOrganization(null);
        setError("");
    }

    return (
        <div>
            <button
            type="button"
            disabled={checking || removing }
            onClick={() => checkOrganization()}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
            >
                {checking ? t("empExp.checkingAccess") : t("empExp.removeOrgButton")}
            </button>

            <div aria-live="polite">
                {!organization && error && (
                    <p className="mt-2 text-sm text-red-700">{error}</p>
                )}
            </div>

            <ConfirmDialog
            open= {organization !== null}
            title={t("empExp.removeOrgTitle")}
            description={
                <>
                <p>
                    {t("empExp.removeOrgDesc", { name: organization?.organization_name || "this organization" })}
                </p>
                <div aria-live="polite">
                    {error && <p className="mt-3 text-red-700">{error}</p>}
                </div>
                </>
            }
            confirmLabel={t("empExp.removeOrgConfirm")}
            cancelLabel={t("empExp.keepOrg")}
            tone="red"
            busy={removing}
            onConfirm={() => removeOrganization()}
            onCancel={cancelRemoval}
            />
        </div>
    )


}