"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * AlAmal mark: a figure rising over a horizon — "amal" means hope.
 * Geometric, single-colour friendly, legible at 16px.
 */
export function LogoMark({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="7" fill={inverse ? "#ffffff" : "#142C3E"} />
      <path
        d="M6.5 23.5c3.2-6.6 6.6-9.9 9.5-9.9s6.3 3.3 9.5 9.9"
        fill="none"
        stroke={inverse ? "#2F7169" : "#6FB0A6"}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="16" cy="9.25" r="2.75" fill={inverse ? "#142C3E" : "#ffffff"} />
    </svg>
  );
}

export function Logo({
  href = "/",
  inverse = false,
  className,
  showTagline = false,
}: {
  href?: string | null;
  inverse?: boolean;
  className?: string;
  showTagline?: boolean;
}) {
  const { t } = useI18n();
  const content = (
    <>
      <LogoMark inverse={inverse} />
      <span className="flex flex-col leading-none">
        <span className={cn("text-[1.0625rem] font-bold tracking-tight", inverse ? "text-white" : "text-navy-900")}>
          {t("brand.name")}
        </span>
        {showTagline && (
          <span className={cn("mt-1 text-[0.6875rem] font-medium", inverse ? "text-navy-200" : "text-ink-muted")}>
            {t("brand.tagline")}
          </span>
        )}
      </span>
    </>
  );
  if (!href) return <span className={cn("inline-flex items-center gap-2.5", className)}>{content}</span>;
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5 rounded-md", className)}
      aria-label={t("brand.homeLabel")}
    >
      {content}
    </Link>
  );
}
