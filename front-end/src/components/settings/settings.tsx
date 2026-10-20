// ---------- Types ----------
export type SectionId =
  | "business" | "account" | "team" | "caisse"
  | "notifications" | "language" | "security" | "billing";

export type SettingsData = {
  // business profile
  businessName: string;
  businessType: string;   // "cosmetics" | "clothing" | "electronics"
  phone: string;
  currency: string;       // "MAD" | "EUR"
  address: string;
  // language & region
  language: string;       // "en" | "fr" | "ar"
  rtl: boolean;
  dateFormat: string;     // "DD/MM/YYYY" | "MM/DD/YYYY"
  // notifications
  notifyLowStock: boolean;
  notifyDailyCaisse: boolean;
  notifyRefunds: boolean;
  notifyWeeklyDigest: boolean;
};

export type SettingsErrors = {
  businessName?: string;
  phone?: string;
};

// ---------- Default data (later: fetched from GET /api/settings) ----------
export const defaultSettings: SettingsData = {
  businessName: "Atlas Cosmetics",
  businessType: "cosmetics",
  phone: "+212 5 22 44 55 66",
  currency: "MAD",
  address: "14 Rue Ibn Battouta, Maârif, Casablanca",
  language: "en",
  rtl: false,
  dateFormat: "DD/MM/YYYY",
  notifyLowStock: true,
  notifyDailyCaisse: true,
  notifyRefunds: true,
  notifyWeeklyDigest: false,
};

// ---------- Validation (the backend must validate again!) ----------
export function validateSettings(data: SettingsData): SettingsErrors {
  const errors: SettingsErrors = {};

  if (data.businessName.trim().length < 2) {
    errors.businessName = "Business name must have at least 2 characters.";
  }
  if (!/^\+?[0-9 ]{9,16}$/.test(data.phone.trim())) {
    errors.phone = "Enter a valid phone number, e.g. +212 5 22 44 55 66.";
  }
  return errors;
}