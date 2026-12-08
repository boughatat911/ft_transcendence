"use client";

import type { Metadata } from 'next';
import { useContext, useState } from 'react';
import InviteEmployeeModal from '@/components/employee/InviteEmployeeModal';
import EmployeeTable from '@/components/employee/EmployeeTable';
import PermissionTable from '@/components/employee/PermissionTable';
import { AuthContext } from '@/contexts/AuthContext';
import AccessDenied from '@/components/shared/AccessDenied';
import RemoveOrgButton from '@/components/employee/RemoveOrgButton';

// export const metadata: Metadata = {
//   title: 'Employees — SellerFlow',
//   description: 'Manage your team and employee information.',
// };


export default function EmployeesPage() {
  
  const { authUser, isLoggedIn, isAuthLoaded } = useContext(AuthContext);
  const isAdmin = authUser?.role === "admin";

  // console.log("Role:", authUser?.role);
  // console.log("Is admin:", isAdmin);
  // console.log("Is logged in:", isLoggedIn);
  // console.log("Auth loaded:", isAuthLoaded);


  const [IsInvitationOpen, setIsInvitationOpen] = useState(false);

  // console.log("Current user:", authUser);
  // console.log("Current role:", authUser?.role);
  // console.log("Is admin:", isAdmin);

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Employees</h1>
          <p>Manage your team and employee information. and what each person can access.</p>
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
              Invite employee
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
          <AccessDenied
           message="Only the organization administrator can manage employees and role permissions." 
          />
    )}  

        <InviteEmployeeModal
          isOpen={IsInvitationOpen}
          onClose={() => setIsInvitationOpen(false)}
        />

      </div>
  );
}
