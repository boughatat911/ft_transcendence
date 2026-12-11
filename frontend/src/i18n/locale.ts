export type Locale = "en" | "fr" | "es";

export const SUPPORTED_LOCALES: Locale[] = ["en", "fr", "es"];
export const LOCALE_STORAGE_KEY = "sellerflow-locale";
export const LOCALE_COOKIE = "locale";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (SUPPORTED_LOCALES as string[]).includes(value);
}
