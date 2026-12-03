'use client';

import Link from 'next/link';
import { ArrowRight, CalendarCheck, HandCoins, HeartHandshake, ReceiptText } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { useMyDonations } from '@/app/hooks/useMyDonations';
import { DonorCampaignGrid, useDonorCampaigns } from '@/app/components/donor/DonorCampaigns';
import { PageHeader } from '@/components/ui/Navigation';
import { ButtonLink } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState, ErrorState, MetricGroup, Skeleton } from '@/components/ui/Feedback';

export default function DonorOverview() {
  const { t, fmt } = useI18n();
  const { donations, summary, loading, error, reload } = useMyDonations();
  const campaigns = useDonorCampaigns();
  const active = (campaigns.data ?? []).filter((c) => c.status === 'ACTIVE');

  return (
    <>
      <PageHeader
        eyebrow={t('donor.overview.eyebrow')}
        title={t('donor.overview.title')}
        description={t('donor.overview.description')}
        actions={
          <ButtonLink href="/pages/dashboards/donor/campaigns" leadingIcon={<HandCoins className="size-4" aria-hidden="true" />}>
            {t('donor.overview.browse')}
          </ButtonLink>
        }
      />

      {error ? (
        <Card>
          <ErrorState compact onRetry={reload} />
        </Card>
      ) : (
        <MetricGroup
          loading={loading}
          columns={4}
          metrics={[
            { label: t('donor.metrics.total'), value: fmt.currency(summary.total), icon: <HandCoins />, emphasis: true },
            { label: t('donor.metrics.campaigns'), value: fmt.number(summary.campaigns), icon: <HeartHandshake /> },
            { label: t('donor.metrics.count'), value: fmt.number(summary.count), icon: <ReceiptText /> },
            {
              label: t('donor.metrics.last'),
              value: <span className="text-lg">{summary.last ? fmt.date(summary.last, 'medium') : '—'}</span>,
              icon: <CalendarCheck />,
            },
          ]}
        />
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_2fr]">
        <Card as="section" aria-labelledby="recent-donations" className="self-start">
          <CardHeader
            id="recent-donations"
            title={t('donor.overview.recent')}
            actions={
              donations.length > 0 && (
                <Link href="/pages/dashboards/donor/MyDonation" className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline underline-offset-4">
                  {t('common.viewAll')}
                  <ArrowRight aria-hidden="true" className="flip-rtl size-4" />
                </Link>
              )
            }
          />
          {loading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : donations.length === 0 ? (
            <EmptyState compact icon={<HeartHandshake />} title={t('donor.history.emptyTitle')} description={t('donor.history.emptyBody')} />
          ) : (
            <ul className="divide-y divide-line">
              {donations.slice(0, 5).map((d, i) => (
                <li key={i} className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900" dir="auto">
                      {d.campaign}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {d.organization} · {fmt.date(d.date)}
                    </p>
                  </div>
                  <span className="tabular shrink-0 text-sm font-bold text-navy-900">{fmt.currency(d.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <section aria-labelledby="support-title">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="support-title" className="text-lg font-bold text-navy-900">
              {t('donor.overview.campaignsTitle')}
            </h2>
            <Link href="/pages/dashboards/donor/campaigns" className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline underline-offset-4">
              {t('common.viewAll')}
              <ArrowRight aria-hidden="true" className="flip-rtl size-4" />
            </Link>
          </div>
          {campaigns.error ? (
            <Card>
              <ErrorState compact onRetry={campaigns.reload} />
            </Card>
          ) : !campaigns.loading && active.length === 0 ? (
            <Card>
              <EmptyState compact icon={<HandCoins />} title={t('donor.campaigns.emptyTitle')} description={t('donor.campaigns.emptyBody')} />
            </Card>
          ) : (
            <DonorCampaignGrid
              campaigns={active}
              loading={campaigns.loading && !campaigns.data}
              limit={2}
              columns={2}
              onDonated={() => {
                campaigns.reload();
                reload();
              }}
            />
          )}
        </section>
      </div>
    </>
  );
}
