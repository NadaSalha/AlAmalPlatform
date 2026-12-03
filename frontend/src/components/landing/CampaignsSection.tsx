"use client";

import { HeartHandshake } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useApi } from "@/lib/useApi";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/Feedback";
import { CampaignCard, CampaignCardSkeleton } from "@/components/campaigns/CampaignCard";
import type { CampaignSummary } from "@/types/campaign";

export function CampaignsSection() {
  const { t } = useI18n();
  const { data, loading, error, reload } = useApi<CampaignSummary[]>("/api/public/campaigns?limit=6");
  const campaigns = data ?? [];

  return (
    <section id="campaigns" aria-labelledby="campaigns-title" className="border-y border-line bg-white py-20 lg:py-28">
      <div className="container-page">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">{t("home.campaigns.eyebrow")}</p>
            <h2 id="campaigns-title" className="type-h1 mt-4">
              {t("home.campaigns.title")}
            </h2>
            <p className="type-lede mt-5">{t("home.campaigns.lede")}</p>
          </div>
          <ButtonLink href="/pages/auth/login" variant="outline" className="self-start md:self-auto">
            {t("home.campaigns.signInToDonate")}
          </ButtonLink>
        </div>

        <div className="mt-12" aria-live="polite" aria-busy={loading}>
          {loading && !data ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <span className="sr-only" role="status">
                {t("home.campaigns.loading")}
              </span>
              {[0, 1, 2].map((i) => (
                <CampaignCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-lg border border-line bg-canvas">
              <ErrorState
                title={t("home.campaigns.errorTitle")}
                description={t("home.campaigns.errorBody")}
                onRetry={reload}
              />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="rounded-lg border border-dashed border-line-strong bg-canvas">
              <EmptyState
                icon={<HeartHandshake />}
                title={t("home.campaigns.emptyTitle")}
                description={t("home.campaigns.emptyBody")}
              />
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {campaigns.map((c) => (
                <li key={c.id}>
                  <CampaignCard campaign={c} href={`/campaigns/${c.id}`} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
