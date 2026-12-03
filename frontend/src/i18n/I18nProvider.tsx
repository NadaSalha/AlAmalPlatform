"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_DIR,
  type Direction,
  type Locale,
} from "./config";
import {
  createFormatters,
  createTranslator,
  type Formatters,
  type TFunction,
} from "./translate";

interface I18nContextValue {
  locale: Locale;
  dir: Direction;
  t: TFunction;
  fmt: Formatters;
  setLocale: (next: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback(
    (next: Locale) => {
      // Persist for the server (cookie) and as a client-side fallback.
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
      try {
        localStorage.setItem(LOCALE_COOKIE, next);
      } catch {
        /* storage unavailable — cookie is enough */
      }
      // Flip document direction immediately, then re-render server parts.
      document.documentElement.lang = next;
      document.documentElement.dir = LOCALE_DIR[next];
      setLocaleState(next);
      router.refresh();
    },
    [router]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir: LOCALE_DIR[locale],
      t: createTranslator(locale),
      fmt: createFormatters(locale),
      setLocale,
    }),
    [locale, setLocale]
  );

  return (
    <I18nContext.Provider value={value}>
      {/* Respect the OS "reduce motion" preference for all framer-motion use. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
