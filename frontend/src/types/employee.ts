export type EmployeeRole =
    | "admin"
    | "manager"
    | "cachier"
    | "accountant";

export type Employee = {
    id: number;
    FullName: string;
    email: string;
    phoneNumber: string | null;
    role: EmployeeRole;
    isAccountVerified: boolean;
    organization_id: number;
    lastseen: string | null;
    createDat: string;
    updateDat: string;
    profile_picture: string | null;
    profile_picture_public_id: string | null;
    isOnline?: boolean;
};
