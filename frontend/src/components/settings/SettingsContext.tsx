"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import type { SettingsData } from "./settings";

interface SettingsContextValue {
  settings: SettingsData;
  setSettings: React.Dispatch<React.SetStateAction<SettingsData>>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const emptySettings: SettingsData = {
  businessName: "",
  businessType: "",
  phone: "",
  city: "",
  address: "",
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
  billing: {
    plan: "SellerFlow Pro Store Plan",
    price: "299 MAD / month",
    renewsOn: "Nov 1, 2026",
    status: "Active",
  },
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingsData>(emptySettings);

  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}