"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu as MenuIcon, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { dashboardPathFor, getStoredSession } from "@/lib/session";

const NAV = [
  { id: "home", key: "nav.home" },
  { id: "about", key: "nav.about" },
  { id: "how-it-works", key: "nav.howItWorks" },
  { id: "organizations", key: "nav.organizations" },
  { id: "campaigns", key: "nav.campaigns" },
  { id: "contact", key: "nav.contact" },
] as const;

export function SiteHeader() {
  const { t } = useI18n();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("home");
  const [dashboardHref, setDashboardHref] = useState<string | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setDashboardHref(dashboardPathFor(getStoredSession()));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy: highlight the section currently in view on the home page.
  useEffect(() => {
    if (!onHome) return;
    const sections = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [onHome]);

  // Close the mobile menu on Escape and when resizing up to desktop.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const href = (id: string) => (id === "home" ? "/" : `/#${id}`);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 h-[var(--header-h)] border-b transition-[background-color,border-color,box-shadow] duration-200",
        scrolled || open ? "border-line bg-white/95 shadow-xs backdrop-blur" : "border-transparent bg-canvas"
      )}
    >
      <div className="container-page flex h-full items-center justify-between gap-6">
        <Logo />

        <nav aria-label={t("nav.primary")} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const isActive = onHome && active === item.id;
              return (
                <li key={item.id}>
                  <Link
                    href={href(item.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative inline-flex h-10 items-center rounded-md px-3 text-sm font-semibold transition-colors",
                      isActive ? "text-navy-900" : "text-ink-muted hover:text-navy-900"
                    )}
                  >
                    {t(item.key)}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-teal-600 transition-opacity",
                        isActive ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher variant="subtle" />
          {dashboardHref ? (
            <ButtonLink href={dashboardHref} size="sm" trailingIcon={<ArrowRight className="flip-rtl size-4" aria-hidden="true" />}>
              {t("nav.dashboard")}
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/pages/auth/login" variant="ghost" size="sm">
                {t("nav.signIn")}
              </ButtonLink>
              <ButtonLink href="/pages/auth/login?mode=signup" size="sm">
                {t("nav.getStarted")}
              </ButtonLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <LanguageSwitcher variant="subtle" compact />
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="flex size-11 items-center justify-center rounded-md text-navy-900 hover:bg-navy-50"
          >
            <span className="sr-only">{open ? t("nav.closeMenu") : t("nav.openMenu")}</span>
            {open ? <X className="size-6" aria-hidden="true" /> : <MenuIcon className="size-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header-h))] animate-enter overflow-y-auto border-b border-line bg-white shadow-lg lg:hidden"
        >
          <nav aria-label={t("nav.primary")} className="container-page py-3">
            <ul className="divide-y divide-line">
              {NAV.map((item) => (
                <li key={item.id}>
                  <Link
                    href={href(item.id)}
                    onClick={() => setOpen(false)}
                    className="flex h-12 items-center justify-between text-base font-semibold text-navy-900"
                  >
                    {t(item.key)}
                    <ArrowRight aria-hidden="true" className="flip-rtl size-4 text-ink-subtle" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 grid gap-2 pb-3 sm:grid-cols-2">
              {dashboardHref ? (
                <ButtonLink href={dashboardHref} fullWidth>
                  {t("nav.dashboard")}
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink href="/pages/auth/login" variant="outline" fullWidth>
                    {t("nav.signIn")}
                  </ButtonLink>
                  <ButtonLink href="/pages/auth/login?mode=signup" fullWidth>
                    {t("nav.getStarted")}
                  </ButtonLink>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
