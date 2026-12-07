import { useApiCall } from "@/lib/APICall"
import { useContext, useState } from "react";
import { tr } from "zod/v4/locales";
import ConfirmDialog from "../ui/ConfirmDialog";
import { AuthContext } from "@/contexts/AuthContext";


type DeletableOrganization = {
    id: number,
    organization_name: string | null;
};

export default function RemoveOrgButton() {

    const apiCall = useApiCall();
    const {setHasOrg} = useContext(AuthContext);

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
                throw new Error("Could not check whether you can remove this organization");
            }

            const data: {organization: DeletableOrganization | null} = await response.json();

            if (!data.organization) {
                setError("Only the organization owner with the admin role can remove it");
                return;
            }

            setOrganization(data.organization);
        } catch(err) {
            setError (err instanceof Error ? err.message : "could not check organization access");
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

                throw new Error(message || "could not remove the organization");
            }
        } catch(err) {
            setError(
                err instanceof Error ? err.message : "could not remove the organization"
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
                {checking ? "Cheking access..." : "remove organization"}
            </button>

            <div aria-live="polite">
                {!organization && error && (
                    <p className="mt-2 text-sm text-red-700">{error}</p>
                )}
            </div>

            <ConfirmDialog
            open= {organization !== null}
            title="Remove organization"
            description={
                <>
                <p>
                    permanently remove{" "}
                    <strong>
                        {organization?.organization_name || "this organization"}
                    </strong>
                    ? everyone will lose access to this workspace
                </p>
                <div aria-live="polite">
                    {error && <p className="mt-3 text-red-700">{error}</p>}
                </div>
                </>
            }
            confirmLabel="Remove organization"
            cancelLabel="Keep organization"
            tone="red"
            busy={removing}
            onConfirm={() => removeOrganization()}
            onCancel={cancelRemoval}
            />
        </div>
    )
    
    
    
    
    
    
    
}