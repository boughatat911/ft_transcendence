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

export type LegalLocale = 'en' | 'fr' | 'es';

export type CompanyInfo = {
    productName: string;
    legalName: string;
    address: string;
    registration: string;
    privacyEmail: string;
    supportEmail: string;
    hostingRegion: string;
    aiProvider: string;
    retentionPeriod: string;
    responseTime: string;
    billingNoticePeriod: string;
    jurisdiction: string;
    controllingLanguage: string;
    minimumAge: number;
    effectiveDate: string;
    lastUpdated: string;
};

export const companyByLocale: Record<LegalLocale, CompanyInfo> = {
    en: company,
    fr: {
        ...company,
        hostingRegion: 'Europe (France)',
        retentionPeriod: '30 jours',
        responseTime: '30 jours',
        billingNoticePeriod: '30 jours',
        jurisdiction: 'Khouribga, Maroc',
        controllingLanguage: 'anglaise',
        effectiveDate: '7 décembre 2026',
        lastUpdated: '7 décembre 2026'
    },
    es: {
        ...company,
        hostingRegion: 'Europa (Francia)',
        retentionPeriod: '30 días',
        responseTime: '30 días',
        billingNoticePeriod: '30 días',
        jurisdiction: 'Khouribga, Marruecos',
        controllingLanguage: 'inglesa',
        effectiveDate: '7 de diciembre de 2026',
        lastUpdated: '7 de diciembre de 2026'
    }
};
