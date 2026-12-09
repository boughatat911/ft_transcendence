"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import type { SettingsData } from "./settings";

interface SettingsContextValue {
  settings: SettingsData;
  setSettings: (settings: SettingsData) => void;
  updateSettings: (changes: Partial<SettingsData>) => void;
  isSettingsLoaded: boolean;
  setIsSettingsLoaded: (loaded: boolean) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const emptySettings: SettingsData = {
  businessName: "",
  phone: "",
  city: "",
  address: "",
  language: "en",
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

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SettingsData>(emptySettings);
  const [isSettingsLoaded, setIsSettingsLoaded] = useState(false);

  const updateSettings = useCallback((changes: Partial<SettingsData>) => {
    setSettings((prev) => ({ ...prev, ...changes }));
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        setSettings,
        updateSettings,
        isSettingsLoaded,
        setIsSettingsLoaded,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}

export type SettingsContextType = {
  settings: SettingsData;
  setSettings: (settings: SettingsData) => void;
  updateSettings: (changes: Partial<SettingsData>) => void;
  isSettingsLoaded: boolean;
  setIsSettingsLoaded: (loaded: boolean) => void;
};