import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, LOCALE_DIR, resolveLocale, type Locale } from "./config";
import { createFormatters, createTranslator } from "./translate";

/** Resolve the request locale on the server (cookie → Accept-Language → en). */
export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const headerStore = await headers();
  return resolveLocale(
    cookieStore.get(LOCALE_COOKIE)?.value,
    headerStore.get("accept-language")
  );
}

/** Translator + formatters for Server Components and metadata. */
export async function getServerI18n() {
  const locale = await getLocale();
  return {
    locale,
    dir: LOCALE_DIR[locale],
    t: createTranslator(locale),
    fmt: createFormatters(locale),
  };
}
