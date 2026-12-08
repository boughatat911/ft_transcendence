export type Organization = {
    id: number;
    organization_name: string;
    phoneNumber: string | null;
    city: string | null;
    address: string | null;
    currency: string;
    language: string;
    notify_low_stock: boolean;
    notify_daily_caisse: boolean;
    notify_refunds: boolean;
    notify_weekly_digest: boolean;
    ownerUserId: number | null;
    createDat: string;
    updateDat: string;
    owner: {
        id: number;
        name: string | null;
        email: string;
    } | null;
};