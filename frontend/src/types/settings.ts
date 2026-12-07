export type AuthUser = {
    id: number;
    FullName: string;
    email: string;
    phoneNumber: string | null;
    role: string;
    organization_id: number | null;
};