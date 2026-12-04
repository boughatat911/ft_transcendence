
export type JWTpayloadtypes = {
    id: number;
    usertype: string;
}

export type AccessToken = {
    accessToken: string;
}

export type GoogleOAuthContext = { flow: "normal" } | { flow: "invitation"; invitationId: number };
export type Activity = {
    id: number;
    organization_id: number;
    user_id: number | null;
    user: {
        id: number;
        FullName: string;
    } | null;
    type: string;
    description: string;
    metadata: {
        saleId?: number;
        orderNumber?: string;
        total?: number;
        paymentMethod?: string;
        customerId?: number | null;
    } | null;
    created_at: string;
};