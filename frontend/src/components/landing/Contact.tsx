"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, HandCoins, Plus, UserRound } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { ButtonLink } from "@/components/ui/Button";

/**
 * "Contact" routes people to the real entry point for their role. No contact
 * details are shown because none are published by the organization yet.
 */
export function Contact() {
  const { t } = useI18n();
  const routes = [
    { icon: UserRound, key: "patients", href: "/pages/auth/login?mode=signup" },
    { icon: Building2, key: "organizations", href: "/pages/auth/login?mode=signup" },
    { icon: HandCoins, key: "donors", href: "/#campaigns" },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-20 lg:py-28">
      <div className="container-page grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <p className="eyebrow">{t("home.contact.eyebrow")}</p>
          <h2 id="contact-title" className="type-h1 mt-4">
            {t("home.contact.title")}
          </h2>
          <p className="type-lede mt-5">{t("home.contact.lede")}</p>
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {routes.map(({ icon: Icon, key, href }) => (
              <li key={key}>
                <Link href={href} className="group flex items-center gap-4 py-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-teal-50 text-teal-700">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-navy-900 group-hover:text-teal-700">
                      {t(`home.contact.routes.${key}.title`)}
                    </span>
                    <span className="mt-0.5 block text-sm text-ink-muted">{t(`home.contact.routes.${key}.body`)}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="flip-rtl size-5 shrink-0 text-ink-subtle group-hover:text-teal-700" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="type-h3">{t("home.faq.title")}</h3>
          <div className="mt-6 divide-y divide-line rounded-lg border border-line bg-white">
            {[1, 2, 3, 4, 5].map((n) => (
              <details key={n} className="group px-5 sm:px-6">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-semibold text-navy-900 rounded-sm">
                  {t(`home.faq.q${n}`)}
                  <Plus
                    aria-hidden="true"
                    className="size-5 shrink-0 text-teal-700 transition-transform duration-200 group-open:rotate-45"
                  />
                </summary>
                <p className="-mt-1 pb-5 text-sm leading-relaxed text-ink-muted">{t(`home.faq.a${n}`)}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="final-cta-title" className="bg-navy-900">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-72 lg:min-h-[28rem]">
          <Image
            src="/images/mobility-run.jpg"
            alt={t("home.finalCta.imageAlt")}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[50%_60%]"
          />
        </div>
        <div className="flex items-center px-6 py-16 sm:px-12 lg:px-16">
          <div className="max-w-lg">
            <h2 id="final-cta-title" className="text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
              {t("home.finalCta.title")}
            </h2>
            <p className="mt-5 text-[1.0625rem] leading-relaxed text-navy-100">{t("home.finalCta.body")}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/pages/auth/login?mode=signup" variant="inverse" size="lg">
                {t("home.finalCta.primary")}
              </ButtonLink>
              <ButtonLink href="/#campaigns" size="lg" variant="inverse-outline">
                {t("home.finalCta.secondary")}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
