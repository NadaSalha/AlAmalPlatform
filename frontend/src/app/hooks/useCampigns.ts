import { useCallback, useEffect, useState } from 'react';

export interface Campaign {
  id: number;
  title: string;
  description: string;
  image: string;
  collected_amount: number;
  target_amount: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELED';
  organization: Organization;
}

export interface Organization {
  id: number;
  name: string;
  phone: string;
}

export const useCampigns = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchCampaigns = useCallback(async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/donor/dashboard`,
        {
          method: 'GET',
          credentials: 'include',
        }
      );
      if (!res.ok) throw new Error('فشل في جلب الحملات');
      const data = await res.json();
      setCampaigns(data);
    } catch (err) {
      console.error(err instanceof Error ? err.message : 'فشل في جلب الحملات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  return { campaigns, loading, refetch: fetchCampaigns };
};
