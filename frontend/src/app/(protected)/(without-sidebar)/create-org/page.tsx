"use client";

import CreateOrganizationPage from "@/components/organization/createOrganization";
import { AuthContext } from "@/contexts/AuthContext";
import { useContext } from "react";

export default function createOrg() {
    const { hasOrg } = useContext(AuthContext)

    if (hasOrg) {
        return null
    }

    return (
        <main className="min-h-screen items-center justify-center ">
            <CreateOrganizationPage />
        </main>
    )
}