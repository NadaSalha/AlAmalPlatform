'use client';

import { useParams } from 'next/navigation';
import { Building2, CalendarDays, Phone } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { useDonorCampaigns } from '@/app/components/donor/DonorCampaigns';
import { DonationForm } from '@/app/components/DonationModal';
import { PageHeader } from '@/components/ui/Navigation';
import { ButtonLink } from '@/components/ui/Button';
import { CampaignStatusBadge } from '@/components/ui/Badge';
import { Card, CardBody } from '@/components/ui/Card';
import { Alert, ErrorState, Skeleton } from '@/components/ui/Feedback';
import { CampaignImage, FundingProgress } from '@/components/campaigns/CampaignCard';

/**
 * Campaign detail for signed-in donors. There is no single-campaign donor
 * endpoint, so the campaign is taken from the donor campaign list.
 */
export default function DonorCampaignDetail() {
  const { t, fmt } = useI18n();
  const { id } = useParams<{ id: string }>();
  const { data, loading, error, reload } = useDonorCampaigns();
  const campaign = (data ?? []).find((c) => String(c.id) === String(id));

  const crumbs = [
    { label: t('donor.nav.campaigns'), href: '/pages/dashboards/donor/campaigns' },
    { label: campaign?.title ?? t('campaigns.detailTitle') },
  ];

  if (loading && !data) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]" aria-busy="true">
        <span className="sr-only" role="status">{t('common.loading')}</span>
        <div className="space-y-4">
          <Skeleton className="aspect-[16/9] w-full rounded-xl" />
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-full" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <>
        <PageHeader breadcrumbs={crumbs} title={t('campaigns.detailTitle')} />
        <Card>
          <ErrorState
            title={error ? undefined : t('campaigns.notFoundTitle')}
            description={error ? undefined : t('campaigns.notFoundBody')}
            onRetry={error ? reload : undefined}
          />
          <div className="pb-10 text-center">
            <ButtonLink href="/pages/dashboards/donor/campaigns" variant="outline" size="sm">
              {t('campaigns.backToCampaigns')}
            </ButtonLink>
          </div>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader breadcrumbs={crumbs} title={campaign.title} />
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
        <article className="min-w-0">
          <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-ivory">
            <CampaignImage src={campaign.image} alt="" priority sizes="(min-width: 1024px) 720px, 100vw" />
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
            <CampaignStatusBadge status={campaign.status} />
            {campaign.end_date && (
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <CalendarDays aria-hidden="true" className="size-4" />
                {t('campaigns.endsOn', { date: fmt.date(campaign.end_date, 'long') })}
              </span>
            )}
          </div>
          <h2 className="mt-8 text-xs font-bold uppercase tracking-[0.12em] text-ink-muted">{t('campaigns.story')}</h2>
          <p className="mt-3 whitespace-pre-line text-[1.0625rem] leading-relaxed text-ink" dir="auto">
            {campaign.description}
          </p>

          {campaign.organization && (
            <Card className="mt-8">
              <CardBody>
                <p className="text-xs font-semibold text-ink-muted">{t('campaigns.organizedBy')}</p>
                <p className="mt-1 flex items-center gap-2 font-bold text-navy-900">
                  <Building2 aria-hidden="true" className="size-4 text-teal-700" />
                  {campaign.organization.name}
                </p>
                {campaign.organization.phone && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted">
                    <Phone aria-hidden="true" className="size-4" />
                    <span dir="ltr">{campaign.organization.phone}</span>
                  </p>
                )}
              </CardBody>
            </Card>
          )}
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardBody className="space-y-6">
              <FundingProgress collected={campaign.collected_amount} target={campaign.target_amount} />
              <dl className="grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
                <div>
                  <dt className="text-xs text-ink-muted">{t('campaigns.goal')}</dt>
                  <dd className="tabular mt-0.5 font-semibold text-navy-900">{fmt.currency(campaign.target_amount)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">{t('campaigns.remaining')}</dt>
                  <dd className="tabular mt-0.5 font-semibold text-navy-900">
                    {fmt.currency(Math.max(0, campaign.target_amount - campaign.collected_amount))}
                  </dd>
                </div>
              </dl>
              {campaign.status === 'ACTIVE' ? (
                <div>
                  <h2 className="mb-4 text-base font-bold text-navy-900">{t('donate.title')}</h2>
                  <DonationForm campaignId={campaign.id} campaignTitle={campaign.title} onDonationSuccess={reload} />
                </div>
              ) : (
                <Alert tone="info">{t('donate.closed')}</Alert>
              )}
            </CardBody>
          </Card>
        </aside>
      </div>
    </>
  );
}
