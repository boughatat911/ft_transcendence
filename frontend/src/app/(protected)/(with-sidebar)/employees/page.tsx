"use client";

import type { Metadata } from 'next';
import { useState } from 'react';
import InviteEmployeeModal from '@/components/employee/InviteEmployeeModal';
import EmployeeTable from '@/components/employee/EmployeeTable';
import PermissionTable from '@/components/employee/PermissionTable';

// export const metadata: Metadata = {
//   title: 'Employees — SellerFlow',
//   description: 'Manage your team and employee information.',
// };

export default function EmployeesPage() {
  
  const [IsInvitationOpen, setIsInvitationOpen] = useState(false);

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Employees</h1>
          <p>Manage your team and employee information. and what each person can access.</p>
        </div>
         
         <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIsInvitationOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-[#5048E4] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4338CA]"
        >
          <span>+</span>
          invite employee
        </button>        
        </div>
    </div>

        <EmployeeTable />

        <PermissionTable />

        <InviteEmployeeModal
          isOpen={IsInvitationOpen}
          onClose={() => setIsInvitationOpen(false)}
        />

      </div>
  );
}
