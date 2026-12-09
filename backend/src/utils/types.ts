
export type JWTpayloadtypes = {
    id: number;
    usertype: string;
}

export type AccessToken = {
    accessToken: string;
}

export type GoogleOAuthContext = { flow: "normal" } | { flow: "invitation"; invitationId: number };

export type SaleTyppe = {
    id: number;
    orderNumber: string;
    customerName: string | null;
    organization: {
        id: number;
        name: string;
    };
    paymentMethod: string;
    status: string;
    subtotal: number;
    discount: number;
    total: number;
    createdAt: string;
};

export type ExpenseCategoryOverview = {
    categoryName: string;
    amount: number;
    count: number;
};

export enum InviteableEmployeeRole {
    MANAGER = 'manager',
    CASHIER = 'cashier',
    ACCOUNTANT = "accountant",
}