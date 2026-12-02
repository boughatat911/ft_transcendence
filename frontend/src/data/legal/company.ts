/**
 * REPLACE EVERY VALUE IN THIS FILE before publishing.
 * Anything in [square brackets] is highlighted in amber on the pages so
 * unfinished placeholders are impossible to miss.
 */
export const company = {
  productName: "SellerFlow",
  legalName: "[Legal entity name]",
  address: "[Registered address], Morocco",
  registration: "[Commercial register / ICE number]",
  privacyEmail: "privacy@your-domain.com",
  supportEmail: "support@your-domain.com",
  hostingRegion: "[hosting region]",
  aiProvider: "[AI provider name]",
  retentionPeriod: "[30 days]",
  responseTime: "[30 days]",
  billingNoticePeriod: "[30 days]",
  jurisdiction: "[City], Morocco",
  controllingLanguage: "[English]",
  minimumAge: 18,
  effectiveDate: "November 28, 2026",
  lastUpdated: "November 28, 2026",
} as const;

export function mail(email: string): string {
  return `[${email}](mailto:${email})`;
}
