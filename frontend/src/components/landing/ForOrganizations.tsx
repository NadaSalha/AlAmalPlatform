"use client";

import Image from "next/image";
import { Boxes, Inbox, Megaphone, Workflow } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { ButtonLink } from "@/components/ui/Button";

export function ForOrganizations() {
  const { t } = useI18n();
  const features = [
    { icon: Inbox, key: "requests" },
    { icon: Boxes, key: "inventory" },
    { icon: Megaphone, key: "campaigns" },
    { icon: Workflow, key: "coordination" },
  ];

  return (
    <section id="organizations" aria-labelledby="orgs-title" className="py-20 lg:py-28">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <p className="eyebrow">{t("home.orgs.eyebrow")}</p>
          <h2 id="orgs-title" className="type-h1 mt-4">
            {t("home.orgs.title")}
          </h2>
          <p className="type-lede mt-5 max-w-xl">{t("home.orgs.lede")}</p>

          <dl className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {features.map(({ icon: Icon, key }) => (
              <div key={key}>
                <dt className="flex items-center gap-3 font-bold text-navy-900">
                  <span className="flex size-9 items-center justify-center rounded-md bg-teal-50 text-teal-700">
                    <Icon aria-hidden="true" className="size-[1.125rem]" />
                  </span>
                  {t(`home.orgs.features.${key}.title`)}
                </dt>
                <dd className="mt-2.5 text-sm leading-relaxed text-ink-muted">{t(`home.orgs.features.${key}.body`)}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href="/pages/auth/login?mode=signup" size="lg">
              {t("home.orgs.cta")}
            </ButtonLink>
            <ButtonLink href="/pages/auth/login" variant="ghost" size="lg">
              {t("home.orgs.secondaryCta")}
            </ButtonLink>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
            <Image
              src="/images/clinical-care.jpg"
              alt={t("home.orgs.imageAlt")}
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              className="object-cover object-[50%_45%]"
            />
          </div>
          <div className="absolute inset-x-4 bottom-4 rounded-lg bg-navy-900/92 p-4 text-white backdrop-blur sm:inset-x-6 sm:bottom-6">
            <p className="text-sm font-semibold">{t("home.orgs.requirementsTitle")}</p>
            <p className="mt-1 text-xs leading-relaxed text-navy-100">{t("home.orgs.requirementsBody")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
