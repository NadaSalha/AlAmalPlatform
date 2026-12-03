"use client";

import { ClipboardList, FileCheck2, Receipt } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useApi } from "@/lib/useApi";
import type { PublicStats } from "@/types/campaign";

/**
 * Platform activity. Figures come from `/api/public/stats` — never invented.
 * If the figures are unavailable (or there is no activity yet) the section
 * presents the platform's commitments instead of numbers.
 */
export function Impact() {
  const { t, fmt } = useI18n();
  const { data, loading, error } = useApi<PublicStats>("/api/public/stats");

  const hasData =
    !!data &&
    (data.completedRequests > 0 || data.organizations > 0 || data.activeCampaigns > 0 || data.totalRaised > 0);

  const metrics = data
    ? [
        { value: fmt.number(data.completedRequests), label: t("home.impact.completedRequests") },
        { value: fmt.number(data.organizations), label: t("home.impact.organizations") },
        { value: fmt.number(data.activeCampaigns), label: t("home.impact.activeCampaigns") },
        { value: fmt.compactCurrency(data.totalRaised), label: t("home.impact.totalRaised") },
      ]
    : [];

  const commitments = [
    { icon: Receipt, title: t("home.impact.commitment1Title"), body: t("home.impact.commitment1Body") },
    { icon: ClipboardList, title: t("home.impact.commitment2Title"), body: t("home.impact.commitment2Body") },
    { icon: FileCheck2, title: t("home.impact.commitment3Title"), body: t("home.impact.commitment3Body") },
  ];

  return (
    <section id="impact" aria-labelledby="impact-title" className="bg-navy-900 text-white">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-[1fr_2fr] lg:items-end lg:py-20">
        <div>
          <p className="eyebrow !text-teal-400">{t("home.impact.eyebrow")}</p>
          <h2 id="impact-title" className="mt-4 text-3xl font-bold tracking-tight text-white text-balance">
            {t("home.impact.title")}
          </h2>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-navy-200">
            {hasData ? t("home.impact.liveNote") : t("home.impact.commitmentNote")}
          </p>
        </div>

        {loading && !data ? (
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-white/10 lg:grid-cols-4" aria-busy="true">
            <span className="sr-only" role="status">
              {t("common.loading")}
            </span>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-3 bg-navy-900 p-5">
                <span className="block h-9 w-20 animate-pulse rounded bg-white/10" />
                <span className="block h-3 w-28 animate-pulse rounded bg-white/10" />
              </div>
            ))}
          </div>
        ) : hasData && !error ? (
          <dl className="grid grid-cols-2 gap-y-8 lg:grid-cols-4">
            {metrics.map((m) => (
              <div key={m.label} className="flex min-w-0 flex-col-reverse gap-2 border-s border-white/15 ps-4 sm:ps-5">
                <dt className="text-sm text-navy-200">{m.label}</dt>
                <dd className="tabular break-words text-2xl font-bold tracking-tight text-white sm:text-4xl">{m.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <ul className="grid gap-8 sm:grid-cols-3">
            {commitments.map(({ icon: Icon, title, body }) => (
              <li key={title} className="border-s border-white/15 ps-5">
                <Icon aria-hidden="true" className="size-5 text-teal-400" />
                <p className="mt-3 font-semibold text-white">{title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-navy-200">{body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
