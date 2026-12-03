/**
 * Localization configuration.
 *
 * The active locale is persisted in a first-party cookie so the server can
 * render `<html lang dir>` correctly on the very first paint (no RTL/LTR
 * flash). There is no locale segment in the URL: the existing `/pages/...`
 * route structure is preserved untouched.
 */
export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export type Direction = "ltr" | "rtl";

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "alamal_locale";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // one year

export const LOCALE_DIR: Record<Locale, Direction> = { en: "ltr", ar: "rtl" };

/**
 * BCP-47 tags handed to `Intl`. Arabic uses Latin digits (`nu-latn`) so that
 * amounts, phone numbers and IDs match what people type into inputs.
 */
export const INTL_LOCALE: Record<Locale, string> = {
  en: "en-US",
  ar: "ar-u-nu-latn",
};

/** Native names, shown in the language switcher. */
export const LOCALE_NATIVE_NAME: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * Resolve the locale for a request: explicit cookie first, then the browser's
 * Accept-Language (Arabic speakers get Arabic on first visit), else English.
 */
export function resolveLocale(
  cookieValue?: string | null,
  acceptLanguage?: string | null
): Locale {
  if (isLocale(cookieValue)) return cookieValue;
  if (acceptLanguage) {
    const first = acceptLanguage.split(",")[0]?.trim().toLowerCase() ?? "";
    if (first.startsWith("ar")) return "ar";
  }
  return DEFAULT_LOCALE;
}
