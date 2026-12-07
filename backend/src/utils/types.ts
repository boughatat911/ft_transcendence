
export type JWTpayloadtypes = {
    id: number;
    usertype: string;
}

export type AccessToken = {
    accessToken: string;
}

export type GoogleOAuthContext = { flow: "normal" } | { flow: "invitation"; invitationId: number };

