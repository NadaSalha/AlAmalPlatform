'use client';

import React, { useEffect, useState } from 'react';
import { useMagicLink } from '../../../hooks/useMagicLink';
import { useI18n } from '@/i18n/I18nProvider';
import { AuthSplit } from '@/components/layout/AuthFrame';
import { Alert } from '@/components/ui/Feedback';
import { LoadingBlock } from '@/components/ui/Spinner';
import { ButtonLink } from '@/components/ui/Button';

export default function MagicLinkPage() {
  const { t } = useI18n();
  const [error, setError] = useState<{ message: string; color: 'red' | 'green' } | null>(null);
  const [pending, setPending] = useState(true);

  useEffect(() => {
    // No token in the URL → nothing to verify.
    if (!new URLSearchParams(window.location.search).get('token')) {
      setPending(false);
      setError({ message: 'auth.errors.linkMissing', color: 'red' });
    }
  }, []);

  useMagicLink(setError, () => setPending(false));

  const failed = error?.color === 'red';

  return (
    <AuthSplit>
      <div className="text-center">
        <h1 className="text-[1.75rem] font-bold tracking-tight text-navy-900">{t('auth.magic.title')}</h1>
        {pending && !failed && <LoadingBlock label={t('auth.magic.verifying')} className="py-10" />}
        {error && (
          <Alert tone={failed ? 'danger' : 'success'} className="mt-6 text-start">
            {t(error.message)}
          </Alert>
        )}
        {failed && (
          <div className="mt-8">
            <ButtonLink href="/pages/auth/login" fullWidth size="lg">
              {t('auth.magic.backToSignIn')}
            </ButtonLink>
            <p className="mt-4 text-sm text-ink-muted">{t('auth.magic.expiredHint')}</p>
          </div>
        )}
      </div>
    </AuthSplit>
  );
}
