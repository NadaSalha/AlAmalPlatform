"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Building2, CalendarDays, Lock } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useApi } from "@/lib/useApi";
import { getStoredSession } from "@/lib/session";
import { organizationTypeLabel } from "@/lib/labels";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Breadcrumbs } from "@/components/ui/Navigation";
import { ButtonLink } from "@/components/ui/Button";
import { CampaignStatusBadge } from "@/components/ui/Badge";
import { ErrorState, Skeleton } from "@/components/ui/Feedback";
import { CampaignImage, FundingProgress } from "@/components/campaigns/CampaignCard";
import type { CampaignSummary } from "@/types/campaign";

export default function PublicCampaignPage() {
  const { t, fmt } = useI18n();
  const { id } = useParams<{ id: string }>();
  const { data: campaign, loading, error, reload } = useApi<CampaignSummary>(id ? `/api/public/campaigns/${id}` : null);
  const [donateHref, setDonateHref] = useState("/pages/auth/login");

  useEffect(() => {
    const s = getStoredSession();
    if (s.role === "DONOR" && s.status === "ACTIVE") setDonateHref(`/pages/dashboards/donor/campaigns/${id}`);
  }, [id]);

  const notFound = (error as { status?: number } | undefined)?.status === 404;

  return (
    <>
      <SiteHeader />
      <main id="main" className="container-page py-8 lg:py-12">
        <Breadcrumbs
          items={[
            { label: t("nav.home"), href: "/" },
            { label: t("nav.campaigns"), href: "/#campaigns" },
            { label: campaign?.title ?? t("campaigns.detailTitle") },
          ]}
        />

        {loading && !campaign ? (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]" aria-busy="true">
            <span className="sr-only" role="status">{t("common.loading")}</span>
            <div className="space-y-4">
              <Skeleton className="aspect-[16/9] w-full rounded-xl" />
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        ) : error || !campaign ? (
          <div className="mt-8 rounded-lg border border-line bg-white">
            <ErrorState
              title={notFound ? t("campaigns.notFoundTitle") : undefined}
              description={notFound ? t("campaigns.notFoundBody") : undefined}
              onRetry={notFound ? undefined : reload}
            />
            <div className="pb-10 text-center">
              <ButtonLink href="/#campaigns" variant="outline" size="sm">
                {t("campaigns.backToCampaigns")}
              </ButtonLink>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
            <article>
              <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-ivory">
                <CampaignImage src={campaign.image} alt="" priority sizes="(min-width: 1024px) 720px, 100vw" />
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <CampaignStatusBadge status={campaign.status} />
                {campaign.organization?.name && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700">
                    <Building2 aria-hidden="true" className="size-4" />
                    {campaign.organization.name}
                  </span>
                )}
              </div>
              <h1 className="type-h1 mt-4">{campaign.title}</h1>
              <h2 className="mt-10 text-xs font-bold uppercase tracking-[0.12em] text-ink-muted">{t("campaigns.story")}</h2>
              <p className="mt-3 whitespace-pre-line text-[1.0625rem] leading-relaxed text-ink" dir="auto">
                {campaign.description}
              </p>
            </article>

            <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
              <div className="rounded-xl border border-line bg-white p-6 shadow-sm">
                <FundingProgress collected={campaign.collected_amount} target={campaign.target_amount} />
                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
                  <div>
                    <dt className="text-xs text-ink-muted">{t("campaigns.goal")}</dt>
                    <dd className="tabular mt-0.5 font-semibold text-navy-900">{fmt.currency(campaign.target_amount)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">{t("campaigns.remaining")}</dt>
                    <dd className="tabular mt-0.5 font-semibold text-navy-900">
                      {fmt.currency(Math.max(0, campaign.target_amount - campaign.collected_amount))}
                    </dd>
                  </div>
                  {campaign.end_date && (
                    <div className="col-span-2 flex items-center gap-2 text-ink-muted">
                      <CalendarDays aria-hidden="true" className="size-4" />
                      {t("campaigns.endsOn", { date: fmt.date(campaign.end_date, "long") })}
                    </div>
                  )}
                </dl>
                {campaign.status === "ACTIVE" && (
                  <ButtonLink href={donateHref} size="lg" fullWidth className="mt-6">
                    {t("campaigns.donateCta")}
                  </ButtonLink>
                )}
                <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
                  <Lock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                  {t("campaigns.secureNote")}
                </p>
              </div>
              {campaign.organization && (
                <div className="mt-4 rounded-xl border border-line bg-canvas p-5">
                  <p className="text-xs font-semibold text-ink-muted">{t("campaigns.organizedBy")}</p>
                  <p className="mt-1 font-bold text-navy-900">{campaign.organization.name}</p>
                  {campaign.organization.type && (
                    <p className="text-sm text-ink-muted">{organizationTypeLabel(t, campaign.organization.type)}</p>
                  )}
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
