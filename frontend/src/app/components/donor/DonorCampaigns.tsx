'use client';

import { useMemo, useState } from 'react';
import { HandCoins, Search } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { useApi, useRedirectOnUnauthorized } from '@/lib/useApi';
import type { CampaignSummary } from '@/types/campaign';
import { CampaignCard, CampaignCardSkeleton } from '@/components/campaigns/CampaignCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Segmented } from '@/components/ui/Navigation';
import { EmptyState, ErrorState } from '@/components/ui/Feedback';
import DonationModal from '../DonationModal';

/** Campaigns visible to donors (`/api/donor/dashboard`, excludes canceled). */
export function useDonorCampaigns() {
  const state = useApi<CampaignSummary[]>('/api/donor/dashboard');
  useRedirectOnUnauthorized(state.error);
  return state;
}

export function DonorCampaignGrid({
  campaigns,
  loading,
  onDonated,
  limit,
  columns = 3,
}: {
  campaigns: CampaignSummary[];
  loading: boolean;
  onDonated: () => void;
  limit?: number;
  columns?: 2 | 3;
}) {
  const { t } = useI18n();
  const [donateTo, setDonateTo] = useState<CampaignSummary | null>(null);
  const shown = limit ? campaigns.slice(0, limit) : campaigns;
  const grid = columns === 2 ? "grid gap-6 sm:grid-cols-2" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

  if (loading) {
    return (
      <div className={grid} aria-busy="true">
        <span className="sr-only" role="status">
          {t('common.loading')}
        </span>
        {Array.from({ length: limit ?? 6 }).map((_, i) => (
          <CampaignCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <>
      <ul className={grid}>
        {shown.map((c) => (
          <li key={c.id}>
            <CampaignCard
              campaign={c}
              href={`/pages/dashboards/donor/campaigns/${c.id}`}
              showStatus
              action={
                c.status === 'ACTIVE' ? (
                  <Button size="sm" onClick={() => setDonateTo(c)} aria-label={t('donate.donateTo', { title: c.title })}>
                    {t('donate.cta')}
                  </Button>
                ) : null
              }
            />
          </li>
        ))}
      </ul>
      <DonationModal
        isOpen={donateTo !== null}
        onClose={() => setDonateTo(null)}
        campaignTitle={donateTo?.title ?? ''}
        campaignId={donateTo?.id ?? 0}
        onDonationSuccess={onDonated}
      />
    </>
  );
}

/** Full campaign discovery: search + status filter + grid. */
export default function DonorCampaigns() {
  const { t } = useI18n();
  const { data, loading, error, reload } = useDonorCampaigns();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'ALL' | 'ACTIVE' | 'COMPLETED'>('ACTIVE');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? []).filter((c) => {
      if (status !== 'ALL' && c.status !== status) return false;
      if (!q) return true;
      return (
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.organization?.name?.toLowerCase().includes(q)
      );
    });
  }, [data, search, status]);

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm:max-w-sm sm:flex-1">
          <label htmlFor="campaign-search" className="sr-only">
            {t('donor.campaigns.search')}
          </label>
          <Input
            id="campaign-search"
            type="search"
            leadingIcon={<Search />}
            placeholder={t('donor.campaigns.searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Segmented
          label={t('donor.campaigns.filter')}
          value={status}
          onChange={setStatus}
          options={[
            { value: 'ACTIVE', label: t('status.campaign.ACTIVE') },
            { value: 'COMPLETED', label: t('status.campaign.COMPLETED') },
            { value: 'ALL', label: t('inventory.all') },
          ]}
        />
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {!loading && t('donor.campaigns.resultCount', { count: filtered.length })}
      </p>

      {error ? (
        <div className="rounded-lg border border-line bg-white">
          <ErrorState onRetry={reload} />
        </div>
      ) : !loading && filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line-strong bg-white">
          <EmptyState
            icon={search ? <Search /> : <HandCoins />}
            title={search ? t('common.noMatches') : t('donor.campaigns.emptyTitle')}
            description={search ? t('common.noMatchesBody') : t('donor.campaigns.emptyBody')}
          />
        </div>
      ) : (
        <DonorCampaignGrid campaigns={filtered} loading={loading && !data} onDonated={reload} />
      )}
    </>
  );
}
