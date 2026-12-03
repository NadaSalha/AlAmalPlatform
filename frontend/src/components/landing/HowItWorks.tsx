"use client";

import Link from "next/link";
import { ArrowRight, Building2, HandCoins, UserRound } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export function HowItWorks() {
  const { t } = useI18n();

  const journeys = [
    {
      key: "patients",
      icon: UserRound,
      href: "/pages/auth/login?mode=signup",
    },
    {
      key: "organizations",
      icon: Building2,
      href: "/pages/auth/login?mode=signup",
    },
    {
      key: "donors",
      icon: HandCoins,
      href: "/#campaigns",
    },
  ] as const;

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="bg-ivory py-20 lg:py-28">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="eyebrow">{t("home.how.eyebrow")}</p>
          <h2 id="how-title" className="type-h1 mt-4">
            {t("home.how.title")}
          </h2>
          <p className="type-lede mt-5">{t("home.how.lede")}</p>
        </div>

        <div className="mt-14 grid overflow-hidden rounded-xl border border-ivory-200 bg-white shadow-xs lg:grid-cols-3 [&>*+*]:border-t [&>*+*]:border-line lg:[&>*+*]:border-t-0 lg:[&>*+*]:border-s">
          {journeys.map(({ key, icon: Icon, href }) => (
            <div key={key} className="flex flex-col p-7 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-md bg-navy-900 text-teal-400">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="text-xl font-bold text-navy-900">{t(`home.how.${key}.title`)}</h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">{t(`home.how.${key}.summary`)}</p>
              <ol className="mt-7 flex-1 space-y-5">
                {[1, 2, 3].map((n) => (
                  <li key={n} className="relative flex gap-3.5">
                    {n < 3 && <span aria-hidden="true" className="absolute start-[13px] top-8 h-[calc(100%-0.75rem)] w-px bg-line" />}
                    <span className="tabular flex size-7 shrink-0 items-center justify-center rounded-full border border-teal-600/40 bg-teal-50 text-xs font-bold text-teal-800">
                      {n}
                    </span>
                    <div className="pt-0.5">
                      <p className="text-[0.9375rem] font-semibold text-navy-900">{t(`home.how.${key}.step${n}`)}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{t(`home.how.${key}.step${n}Body`)}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link
                href={href}
                className="mt-8 inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-semibold text-teal-700 hover:underline underline-offset-4"
              >
                {t(`home.how.${key}.cta`)}
                <ArrowRight aria-hidden="true" className="flip-rtl size-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
