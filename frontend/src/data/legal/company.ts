export const company = {
    productName: 'SellerFlow',
    legalName: 'SellerFlow SAS',
    address: 'Khouribga, Béni Mellal-Khénifra, Morocco',
    registration: 'RC Khouribga 12345   ICE 003456789000012',
    privacyEmail: 'privacy@sellerflow.ma',
    supportEmail: 'support@sellerflow.ma',
    hostingRegion: 'Europe (France)',
    aiProvider: 'Groq',
    retentionPeriod: '30 days',
    responseTime: '30 days',
    billingNoticePeriod: '30 days',
    jurisdiction: 'Khouribga, Morocco',
    controllingLanguage: 'English',
    minimumAge: 18,
    effectiveDate: 'December 7, 2026',
    lastUpdated: 'December 7, 2026'
} as const;

export function mail(email: string): string {
    return `[${email}](mailto:${email})`;
}
