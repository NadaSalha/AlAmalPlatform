"use client";

import Image from "next/image";
import { Eye, HandHeart, Network } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

export function About() {
  const { t } = useI18n();
  const principles = [
    { icon: HandHeart, title: t("home.about.principle1Title"), body: t("home.about.principle1Body") },
    { icon: Eye, title: t("home.about.principle2Title"), body: t("home.about.principle2Body") },
    { icon: Network, title: t("home.about.principle3Title"), body: t("home.about.principle3Body") },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="py-20 lg:py-28">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="relative order-last lg:order-first">
          <div className="relative aspect-[3/2] overflow-hidden rounded-xl">
            <Image
              src="/images/community-walk.jpg"
              alt={t("home.about.imageAlt")}
              fill
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
              <Image
                src="/images/everyday-seated.jpg"
                alt={t("home.about.imageAlt2")}
                fill
                sizes="(min-width: 1024px) 270px, 50vw"
                className="object-cover object-[50%_60%]"
              />
            </div>
            <div className="flex flex-col justify-end rounded-xl bg-teal-50 p-5">
              <p className="text-sm font-semibold leading-snug text-teal-800">{t("home.about.quote")}</p>
            </div>
          </div>
        </div>

        <div>
          <p className="eyebrow">{t("home.about.eyebrow")}</p>
          <h2 id="about-title" className="type-h1 mt-4">
            {t("home.about.title")}
          </h2>
          <div className="mt-6 space-y-4 text-[1.0625rem] leading-relaxed text-ink-muted">
            <p>{t("home.about.body1")}</p>
            <p>{t("home.about.body2")}</p>
          </div>
          <ul className="mt-10 space-y-6">
            {principles.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-navy-900 text-teal-400">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold text-navy-900">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
