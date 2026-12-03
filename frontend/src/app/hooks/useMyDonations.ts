'use client';
import { useMemo } from 'react';
import { useApi, useRedirectOnUnauthorized } from '@/lib/useApi';

export interface MyDonation {
  amount: number;
  date: string;
  campaign: string;
  organization: string;
  paymentMethod: string;
}

type DonationsResponse = { donations: MyDonation[] | { donations?: MyDonation[] } };

/**
 * The donor's donation history from `/api/donor/my-donations`.
 * (When no donor profile exists the API nests an object instead of an array;
 * that case is normalised to an empty list.)
 */
export const useMyDonations = () => {
  const { data, loading, error, reload } = useApi<DonationsResponse>('/api/donor/my-donations');
  useRedirectOnUnauthorized(error);

  const donations = useMemo<MyDonation[]>(() => {
    const raw = data?.donations;
    if (Array.isArray(raw)) return raw;
    if (raw && Array.isArray(raw.donations)) return raw.donations;
    return [];
  }, [data]);

  const summary = useMemo(
    () => ({
      total: donations.reduce((s, d) => s + (Number(d.amount) || 0), 0),
      count: donations.length,
      campaigns: new Set(donations.map((d) => d.campaign)).size,
      last: donations[0]?.date ?? null,
    }),
    [donations]
  );

  return { donations, summary, loading, error, reload };
};
