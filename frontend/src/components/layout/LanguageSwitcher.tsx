"use client";

import { Languages } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";
import { LOCALE_NATIVE_NAME, type Locale } from "@/i18n/config";

/**
 * Two-language toggle. Shows the *target* language in its own script so a
 * speaker of that language can always find it.
 */
export function LanguageSwitcher({
  variant = "default",
  className,
  compact = false,
}: {
  variant?: "default" | "inverse" | "subtle";
  className?: string;
  compact?: boolean;
}) {
  const { locale, setLocale, t } = useI18n();
  const target: Locale = locale === "en" ? "ar" : "en";
  return (
    <button
      type="button"
      onClick={() => setLocale(target)}
      lang={target}
      aria-label={t("language.switchTo", { language: LOCALE_NATIVE_NAME[target] })}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-md px-2.5 text-sm font-semibold transition-colors",
        variant === "default" && "border border-line-strong bg-white text-navy-900 hover:bg-navy-50",
        variant === "subtle" && "text-navy-900 hover:bg-navy-50",
        variant === "inverse" && "border border-white/20 text-white hover:bg-white/10",
        className
      )}
    >
      <Languages aria-hidden="true" className="size-4" />
      <span className={cn(compact && "sr-only sm:not-sr-only")}>{LOCALE_NATIVE_NAME[target]}</span>
    </button>
  );
}
