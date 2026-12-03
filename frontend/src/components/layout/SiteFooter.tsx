"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/I18nProvider";
import { Logo } from "@/components/brand/Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";

/**
 * Institutional footer. Only real destinations are linked — no invented
 * contact details, social profiles or policy pages.
 */
export function SiteFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  const columns = [
    {
      title: t("footer.platform"),
      links: [
        { label: t("nav.about"), href: "/#about" },
        { label: t("nav.howItWorks"), href: "/#how-it-works" },
        { label: t("nav.campaigns"), href: "/#campaigns" },
      ],
    },
    {
      title: t("footer.participate"),
      links: [
        { label: t("footer.requestSupport"), href: "/pages/auth/login?mode=signup" },
        { label: t("footer.joinOrganization"), href: "/#organizations" },
        { label: t("footer.supportCampaign"), href: "/#campaigns" },
      ],
    },
    {
      title: t("footer.account"),
      links: [
        { label: t("nav.signIn"), href: "/pages/auth/login" },
        { label: t("nav.getStarted"), href: "/pages/auth/login?mode=signup" },
        { label: t("nav.contact"), href: "/#contact" },
      ],
    },
  ];

  return (
    <footer className="bg-navy-950 text-navy-100">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-sm">
          <Logo inverse showTagline />
          <p className="mt-6 text-sm leading-relaxed text-navy-200">{t("footer.mission")}</p>
          <div className="mt-6">
            <LanguageSwitcher variant="inverse" />
          </div>
        </div>
        <nav aria-label={t("footer.navLabel")} className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-teal-400">{col.title}</h2>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="text-sm text-navy-100 hover:text-white hover:underline underline-offset-4">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-navy-200 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("footer.copyright", { year })}</p>
          <p>{t("footer.photoCredit")}</p>
        </div>
      </div>
    </footer>
  );
}
