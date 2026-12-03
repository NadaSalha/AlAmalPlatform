"use client";

import Image from "next/image";
import { ArrowRight, CreditCard, FileCheck2, Languages } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { ButtonLink } from "@/components/ui/Button";

export function Hero() {
  const { t } = useI18n();

  const trust = [
    { icon: CreditCard, text: t("home.hero.trust.payments") },
    { icon: FileCheck2, text: t("home.hero.trust.documents") },
    { icon: Languages, text: t("home.hero.trust.languages") },
  ];

  const journey = [
    { title: t("home.hero.journey.step1"), body: t("home.hero.journey.step1Body") },
    { title: t("home.hero.journey.step2"), body: t("home.hero.journey.step2Body") },
    { title: t("home.hero.journey.step3"), body: t("home.hero.journey.step3Body") },
  ];

  return (
    <section id="home" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="container-page grid items-center gap-14 pt-8 pb-20 lg:grid-cols-[1.08fr_1fr] lg:gap-16 lg:pt-14 lg:pb-28">
        <div className="max-w-2xl">
          <p className="eyebrow">{t("home.hero.eyebrow")}</p>
          <h1 id="hero-title" className="type-display mt-5">
            {t("home.hero.title")}
          </h1>
          <p className="type-lede mt-6 max-w-xl">{t("home.hero.lede")}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink
              href="/pages/auth/login?mode=signup"
              size="lg"
              trailingIcon={<ArrowRight className="flip-rtl size-4" aria-hidden="true" />}
            >
              {t("home.hero.primaryCta")}
            </ButtonLink>
            <ButtonLink href="/#campaigns" variant="outline" size="lg">
              {t("home.hero.secondaryCta")}
            </ButtonLink>
          </div>
          <ul className="mt-12 grid gap-4 border-t border-line pt-7 sm:grid-cols-3">
            {trust.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-2.5 text-sm leading-snug text-ink-muted">
                <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-teal-700" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          {/* Ivory plate anchors the photograph */}
          <div aria-hidden="true" className="absolute -inset-x-3 top-12 -bottom-6 rounded-2xl bg-ivory sm:-end-8 sm:start-16" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl shadow-md">
            <Image
              src="/images/hero-street.jpg"
              alt={t("home.hero.imageAlt")}
              fill
              priority
              sizes="(min-width: 1024px) 520px, (min-width: 640px) 448px, 100vw"
              className="object-cover object-[50%_35%]"
            />
          </div>

          {/* How a request moves — informational, not data */}
          <figure className="relative mt-4 rounded-lg border border-line bg-white p-5 shadow-lg sm:absolute sm:-bottom-8 sm:-start-10 sm:mt-0 sm:w-72">
            <figcaption className="text-xs font-bold uppercase tracking-[0.12em] text-teal-700">
              {t("home.hero.journey.title")}
            </figcaption>
            <ol className="mt-4 space-y-4">
              {journey.map((step, i) => (
                <li key={step.title} className="relative flex gap-3">
                  {i < journey.length - 1 && (
                    <span aria-hidden="true" className="absolute start-[11px] top-7 h-[calc(100%-0.5rem)] w-px bg-line-strong" />
                  )}
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[0.6875rem] font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{step.title}</p>
                    <p className="text-xs text-ink-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </figure>
        </div>
      </div>
    </section>
  );
}
