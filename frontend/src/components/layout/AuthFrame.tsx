"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";

/** Top bar shared by every authentication and onboarding screen. */
export function AuthTopBar({ inverseOnLg = false, children }: { inverseOnLg?: boolean; children?: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-8">
      <div className={cn(inverseOnLg && "lg:invisible")}>
        <Logo />
      </div>
      <div className="flex items-center gap-2">
        {children}
        <Link
          href="/"
          className="hidden h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold text-ink-muted hover:bg-navy-50 hover:text-navy-900 sm:inline-flex"
        >
          <ArrowLeft aria-hidden="true" className="flip-rtl size-4" />
          {t("auth.backHome")}
        </Link>
        <LanguageSwitcher variant="subtle" />
      </div>
    </div>
  );
}

/**
 * Split authentication frame: brand panel with photography on large screens,
 * focused form column everywhere.
 */
export function AuthSplit({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-navy-900 lg:block">
        <Image
          src="/images/everyday-seated.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover object-[50%_55%] opacity-60"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/55 to-navy-950/30" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <Logo inverse showTagline />
          <div className="max-w-md">
            <p className="text-2xl font-semibold leading-snug text-white text-balance xl:text-[1.75rem]">
              {t("auth.panel.quote")}
            </p>
            <ul className="mt-8 space-y-3 text-sm text-navy-100">
              {[1, 2, 3].map((n) => (
                <li key={n} className="flex items-center gap-3">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-teal-400" />
                  {t(`auth.panel.point${n}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
      <div className="flex min-h-dvh flex-col">
        <AuthTopBar inverseOnLg />
        <main id="main" className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[26rem]">{children}</div>
        </main>
      </div>
    </div>
  );
}
