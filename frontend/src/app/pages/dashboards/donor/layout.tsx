'use client';

import React, { useEffect, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { HandCoins, LayoutDashboard, ReceiptText } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { TopNavShell } from '@/components/layout/PortalShell';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function DonorLayout({ children }: { children: React.ReactNode }) {
  const { t, locale } = useI18n();
  const [userName, setUserName] = useState('');

  useEffect(() => {
    try {
      setUserName(localStorage.getItem('username') || '');
    } catch {
      /* ignore */
    }
  }, []);

  return (
    // Re-mount Elements on language change so Stripe's own messages follow it.
    <Elements stripe={stripePromise} options={{ locale }} key={locale}>
      <TopNavShell
        userName={userName || t('portal.donor')}
        userSubtitle={t('portal.donorRole')}
        nav={[
          { href: '/pages/dashboards/donor', label: t('donor.nav.overview'), icon: <LayoutDashboard />, exact: true },
          { href: '/pages/dashboards/donor/campaigns', label: t('donor.nav.campaigns'), icon: <HandCoins /> },
          { href: '/pages/dashboards/donor/MyDonation', label: t('donor.nav.history'), icon: <ReceiptText /> },
        ]}
      >
        {children}
      </TopNavShell>
    </Elements>
  );
}
