'use client';

import type { Metadata } from 'next';
import { useContext, useState } from 'react';
import InviteEmployeeModal from '@/components/employee/InviteEmployeeModal';
import EmployeeTable from '@/components/employee/EmployeeTable';
import PermissionTable from '@/components/employee/PermissionTable';
import { AuthContext } from '@/contexts/AuthContext';
import AccessDenied from '@/components/shared/AccessDenied';
import RemoveOrgButton from '@/components/employee/RemoveOrgButton';
import { useTranslation } from '@/i18n/TranslationContext';


export default function EmployeesPage() {
    const { authUser, isLoggedIn, isAuthLoaded } = useContext(AuthContext);
    const isAdmin = authUser?.role === 'admin';
    const { t } = useTranslation();

    const [IsInvitationOpen, setIsInvitationOpen] = useState(false);
    if (!isAdmin) {
        return (
            <AccessDenied message="Only the organization administrator can manage employees and role permissions." />
        )
    }
    return (
        <div className="w-full min-w-0 space-y-6">
            <div className="page-header">
                <div className="page-header-left">
                    <h1>{t("empExp.pageEmployeesTitle")}</h1>
                    <p>{t("empExp.pageEmployeesSubtitle")}</p>
                </div>

                <div className="flex items-center gap-3">
                    {isAdmin && (
                        <div className="flex flex-wrap items-start gap-3">
                            <button
                                type="button"
                                onClick={() => setIsInvitationOpen(true)}
                                className="flex items-center gap-2 rounded-lg bg-[#5048E4] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
                            >
                                <span aria-hidden="true">+</span>
                                {t("empExp.inviteEmployeeButton")}
                            </button>

                            <RemoveOrgButton />
                        </div>
                    )}
                </div>
            </div>

            {isAdmin ? (
                <>
                    <EmployeeTable />
                    <PermissionTable />
                </>
            ) : (
                <AccessDenied message={t("empExp.accessDeniedEmployees")} />
            )}

            <InviteEmployeeModal isOpen={IsInvitationOpen} onClose={() => setIsInvitationOpen(false)} />
        </div>
    );
}
