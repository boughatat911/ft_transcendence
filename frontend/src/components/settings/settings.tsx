export type SettingsData = {
  businessName: string;
  businessType: string;
  phone: string;
  city: string;
  address?: string;
  language: string;
  rtl: boolean;
  dateFormat: string;
  notifyLowStock: boolean;
  notifyDailyCaisse: boolean;
  notifyRefunds: boolean;
  notifyWeeklyDigest: boolean;
  account: {
    id: number;
    fullName: string;
    email: string;
    phoneNumber: string;
    role: string;
  };
  team: {
    memberCount: number;
  };
};

export type SettingsErrors = Partial<Record<keyof SettingsData, string>>;

export type SectionId =
  | "business"
  | "account"
  | "team"
  | "notifications"
  | "language"
  | "security";

export const defaultSettings: SettingsData = {
  businessName: "Atlas Cosmetics",
  businessType: "cosmetics",
  city: "Casablanca",
  phone: "+212522445566",
  address: "14 Rue Ibn Battouta, Maârif, Casablanca",
  language: "en",
  rtl: false,
  dateFormat: "DD/MM/YYYY",
  notifyLowStock: true,
  notifyDailyCaisse: true,
  notifyRefunds: true,
  notifyWeeklyDigest: false,
  account: {
    id: 0,
    fullName: "",
    email: "",
    phoneNumber: "",
    role: "",
  },
  team: {
    memberCount: 0,
  },
};

function validatePhone(phoneNumber: string) {
  const regionPhone = phoneNumber.slice(0, 4)
  const numbers = phoneNumber.slice(4, phoneNumber.length);
  if (regionPhone === "+212" && /^\d{9}$/.test(numbers))
    return true;
  return false
}

export function validateSettings(data: SettingsData): SettingsErrors {
  const errors: SettingsErrors = {};
  if (data.businessName.trim().length < 2)
    errors.businessName = "Business name must have at least 2 characters.";
  if (!data.businessType)
    errors.businessType = "Please select a business type.";
  if (data.phone.trim().length != 13 || !validatePhone(data.phone.trim()))
    errors.phone = "Enter a valid phone number, example : +212XXXXXXXXX";
  return errors;
}
