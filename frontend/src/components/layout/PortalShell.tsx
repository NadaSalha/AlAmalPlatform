"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, LogOut, Menu as MenuIcon, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/I18nProvider";
import { Logo } from "@/components/brand/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Menu, type MenuItem } from "@/components/ui/Navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { logout } from "@/lib/session";

export interface PortalNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  /** Exact match only (for index routes). */
  exact?: boolean;
}

function isActive(pathname: string, item: PortalNavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function useSignOut() {
  const router = useRouter();
  return async () => {
    await logout();
    router.push("/pages/auth/login");
  };
}

/* ---------------------------------------------------------------------------
 * User menu (avatar + name → menu)
 * ------------------------------------------------------------------------ */
export function UserMenu({
  name,
  subtitle,
  items = [],
}: {
  name: string;
  subtitle?: string;
  items?: MenuItem[];
}) {
  const { t } = useI18n();
  const signOut = useSignOut();
  return (
    <Menu
      triggerLabel={t("portal.accountMenu", { name })}
      triggerClassName="flex h-10 items-center gap-2 rounded-md ps-1 pe-2 hover:bg-navy-50"
      trigger={
        <>
          <Avatar name={name} size="sm" />
          <span className="hidden max-w-40 truncate text-sm font-semibold text-navy-900 sm:inline">{name}</span>
          <ChevronDown aria-hidden="true" className="hidden size-4 text-ink-muted sm:block" />
        </>
      }
      header={
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-navy-900">{name}</p>
          {subtitle && <p className="truncate text-xs text-ink-muted">{subtitle}</p>}
        </div>
      }
      items={[
        ...items,
        { label: t("portal.signOut"), icon: <LogOut />, onSelect: signOut, tone: "danger" },
      ]}
    />
  );
}

/* ---------------------------------------------------------------------------
 * Sidebar shell — organization portal
 * ------------------------------------------------------------------------ */
export function SidebarShell({
  nav,
  identity,
  userName,
  userSubtitle,
  children,
}: {
  nav: PortalNavItem[];
  identity: { name: string; subtitle?: string };
  userName: string;
  userSubtitle?: string;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Close drawer on navigation
  useEffect(() => setDrawer(false), [pathname]);

  // Drawer: Escape to close, trap focus, lock scroll
  useEffect(() => {
    if (!drawer) return;
    const toggle = toggleRef.current;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = drawerRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(false);
      if (e.key === "Tab" && drawerRef.current) {
        const nodes = Array.from(drawerRef.current.querySelectorAll<HTMLElement>("a, button"));
        const a = nodes[0];
        const b = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          b.focus();
        } else if (!e.shiftKey && document.activeElement === b) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      toggle?.focus();
    };
  }, [drawer]);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo inverse />
      </div>
      <div className="mx-3 mb-4 flex items-center gap-3 rounded-lg bg-white/[0.06] px-3 py-3 ring-1 ring-white/10">
        <Avatar name={identity.name} size="sm" tone="teal" className="bg-teal-600 text-white ring-0" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{identity.name}</p>
          {identity.subtitle && <p className="truncate text-xs text-navy-200">{identity.subtitle}</p>}
        </div>
      </div>
      <nav aria-label={t("portal.mainNav")} className="flex-1 overflow-y-auto px-3">
        <ul className="space-y-0.5">
          {nav.map((item) => {
            const active = isActive(pathname, item);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold transition-colors",
                    active ? "bg-white/[0.09] text-white" : "text-navy-200 hover:bg-white/[0.05] hover:text-white"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-y-2 start-0 w-[3px] rounded-full bg-teal-400 transition-opacity",
                      active ? "opacity-100" : "opacity-0"
                    )}
                  />
                  <span aria-hidden="true" className={cn("[&>svg]:size-[1.125rem]", active ? "text-teal-400" : "text-navy-200 group-hover:text-white")}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="space-y-2 border-t border-white/10 p-3">
        <LanguageSwitcher variant="inverse" className="w-full justify-start" />
        <SignOutButton />
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-canvas lg:ps-64">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 bg-navy-900 lg:block">{sidebar}</aside>

      {/* Mobile drawer */}
      {drawer &&
        createPortal(
          <div className="fixed inset-0 z-[60] lg:hidden">
            <div aria-hidden="true" className="absolute inset-0 animate-fade bg-navy-950/55" onClick={() => setDrawer(false)} />
            <div
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label={t("portal.mainNav")}
              className="absolute inset-y-0 start-0 w-[min(18rem,85vw)] animate-enter bg-navy-900 shadow-lg"
            >
              <button
                type="button"
                onClick={() => setDrawer(false)}
                className="absolute end-2 top-3 flex size-10 items-center justify-center rounded-md text-navy-100 hover:bg-white/10"
                aria-label={t("common.close")}
              >
                <X className="size-5" aria-hidden="true" />
              </button>
              {sidebar}
            </div>
          </div>,
          document.body
        )}

      <div className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setDrawer(true)}
            aria-expanded={drawer}
            className="-ms-2 flex size-11 items-center justify-center rounded-md text-navy-900 hover:bg-navy-50 lg:hidden"
          >
            <MenuIcon className="size-6" aria-hidden="true" />
            <span className="sr-only">{t("nav.openMenu")}</span>
          </button>
          <span className="lg:hidden">
            <Logo href={null} />
          </span>
        </div>
        <UserMenu name={userName} subtitle={userSubtitle} />
      </div>

      <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}

function SignOutButton() {
  const { t } = useI18n();
  const signOut = useSignOut();
  return (
    <button
      type="button"
      onClick={signOut}
      className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-semibold text-navy-200 hover:bg-white/[0.05] hover:text-white"
    >
      <LogOut aria-hidden="true" className="size-4" />
      {t("portal.signOut")}
    </button>
  );
}

/* ---------------------------------------------------------------------------
 * Top-nav shell — donor and patient portals
 * ------------------------------------------------------------------------ */
export function TopNavShell({
  nav = [],
  userName,
  userSubtitle,
  children,
  contentClassName,
}: {
  nav?: PortalNavItem[];
  userName: string;
  userSubtitle?: string;
  children: React.ReactNode;
  contentClassName?: string;
}) {
  const { t } = useI18n();
  const pathname = usePathname();

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Logo />
            {nav.length > 0 && (
              <nav aria-label={t("portal.mainNav")} className="hidden md:block">
                <ul className="flex items-center gap-1">
                  {nav.map((item) => {
                    const active = isActive(pathname, item);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "relative inline-flex h-16 items-center gap-2 px-3 text-sm font-semibold transition-colors",
                            active ? "text-navy-900" : "text-ink-muted hover:text-navy-900"
                          )}
                        >
                          <span aria-hidden="true" className="[&>svg]:size-4">
                            {item.icon}
                          </span>
                          {item.label}
                          <span
                            aria-hidden="true"
                            className={cn("absolute inset-x-3 bottom-0 h-0.5 bg-teal-600", active ? "opacity-100" : "opacity-0")}
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <LanguageSwitcher variant="subtle" compact />
            <UserMenu name={userName} subtitle={userSubtitle} />
          </div>
        </div>
        {nav.length > 0 && (
          <nav aria-label={t("portal.mainNav")} className="border-t border-line md:hidden">
            <ul className="hide-scrollbar flex overflow-x-auto px-2">
              {nav.map((item) => {
                const active = isActive(pathname, item);
                return (
                  <li key={item.href} className="shrink-0">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-12 items-center gap-2 border-b-2 px-3 text-sm font-semibold",
                        active ? "border-teal-600 text-navy-900" : "border-transparent text-ink-muted"
                      )}
                    >
                      <span aria-hidden="true" className="[&>svg]:size-4">
                        {item.icon}
                      </span>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>
      <main id="main" className={cn("mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8", contentClassName)}>
        {children}
      </main>
    </div>
  );
}
