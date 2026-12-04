"use client";

import { useEffect } from "react";
import { useSettings } from "./SettingsContext";
import { getSettings as getSettingsApi } from "@/lib/api/settings";

export default function SettingsFetcher() {
  const { isSettingsLoaded, updateSettings, setIsSettingsLoaded } = useSettings();

  useEffect(() => {
    if (isSettingsLoaded) return;

    const loadSettings = async () => {
      try {
        const data = await getSettingsApi();
        updateSettings(data);
      } catch (error) {
        console.error("Failed to load settings:", error);
      } finally {
        setIsSettingsLoaded(true);
      }
    };

    loadSettings();
  }, [isSettingsLoaded, updateSettings, setIsSettingsLoaded]);

  return null;
}