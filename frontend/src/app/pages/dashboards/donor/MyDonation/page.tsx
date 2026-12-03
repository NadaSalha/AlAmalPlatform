'use client';

import React from 'react';
import { HeartHandshake } from 'lucide-react';
import { useMyDonations, type MyDonation } from '@/app/hooks/useMyDonations';
import { useI18n } from '@/i18n/I18nProvider';
import { PageHeader } from '@/components/ui/Navigation';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState, ErrorState, MetricGroup } from '@/components/ui/Feedback';

export default function MyDonation() {
  const { t, fmt } = useI18n();
  const { donations, summary, loading, error, reload } = useMyDonations();

  const columns: Column<MyDonation & { _i: number }>[] = [
    {
      key: 'campaign',
      header: t('donor.history.cols.campaign'),
      mobile: 'title',
      cell: (d) => (
        <span className="font-semibold text-navy-900" dir="auto">
          {d.campaign}
        </span>
      ),
    },
    { key: 'org', header: t('donor.history.cols.organization'), cell: (d) => <span dir="auto">{d.organization}</span> },
    {
      key: 'date',
      header: t('donor.history.cols.date'),
      cell: (d) => <span className="whitespace-nowrap">{fmt.dateTime(d.date)}</span>,
    },
    {
      key: 'method',
      header: t('donor.history.cols.method'),
      cell: (d) => (d.paymentMethod === 'Credit Card' ? t('donor.history.card') : d.paymentMethod),
    },
    {
      key: 'amount',
      header: t('donor.history.cols.amount'),
      align: 'end',
      cell: (d) => <span className="tabular font-bold text-navy-900">{fmt.currency(d.amount)}</span>,
    },
  ];

  const rows = donations.map((d, i) => ({ ...d, _i: i }));

  return (
    <>
      <PageHeader title={t('donor.history.title')} description={t('donor.history.description')} />

      {error ? (
        <div className="rounded-lg border border-line bg-white">
          <ErrorState onRetry={reload} />
        </div>
      ) : (
        <>
          <MetricGroup
            loading={loading}
            columns={3}
            metrics={[
              { label: t('donor.metrics.total'), value: fmt.currency(summary.total) },
              { label: t('donor.metrics.count'), value: fmt.number(summary.count) },
              { label: t('donor.metrics.campaigns'), value: fmt.number(summary.campaigns) },
            ]}
          />
          <div className="mt-6">
            <DataTable
              columns={columns}
              rows={rows}
              getRowKey={(d) => d._i}
              caption={t('donor.history.title')}
              loading={loading}
              empty={
                <EmptyState
                  compact
                  icon={<HeartHandshake />}
                  title={t('donor.history.emptyTitle')}
                  description={t('donor.history.emptyBody')}
                  action={
                    <ButtonLink href="/pages/dashboards/donor/campaigns" size="sm">
                      {t('donor.overview.browse')}
                    </ButtonLink>
                  }
                />
              }
            />
          </div>
        </>
      )}
    </>
  );
}
