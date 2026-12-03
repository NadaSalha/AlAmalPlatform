'use client';

import { useI18n } from '@/i18n/I18nProvider';
import DonorCampaigns from '@/app/components/donor/DonorCampaigns';
import { PageHeader } from '@/components/ui/Navigation';

export default function DonorCampaignsPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t('donor.campaigns.title')} description={t('donor.campaigns.description')} />
      <DonorCampaigns />
    </>
  );
}
