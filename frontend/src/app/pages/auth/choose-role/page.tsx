'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building2, Check, HandCoins, UserRound } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { AuthTopBar } from '@/components/layout/AuthFrame';
import { Alert } from '@/components/ui/Feedback';
import { Spinner } from '@/components/ui/Spinner';
import { formPathFor } from '@/lib/session';
import { cn } from '@/lib/cn';

type RoleType = 'PATIENT' | 'ORGANIZATION' | 'DONOR';

const ROLES: Array<{ role: RoleType; key: string; icon: React.ElementType }> = [
  { role: 'PATIENT', key: 'patient', icon: UserRound },
  { role: 'ORGANIZATION', key: 'organization', icon: Building2 },
  { role: 'DONOR', key: 'donor', icon: HandCoins },
];

export default function ChooseRole() {
  const { t } = useI18n();
  const router = useRouter();
  const [pendingRole, setPendingRole] = useState<RoleType | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChooseRole = async (role: RoleType) => {
    try {
      setPendingRole(role);
      setError(null);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/roles/assign-role`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ role }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || 'auth.role.error');
        setPendingRole(null);
        return;
      }

      localStorage.setItem('role', role);
      router.push(formPathFor(role));
    } catch (err) {
      console.error(err);
      setError('auth.errors.network');
      setPendingRole(null);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <AuthTopBar />
      <main id="main" className="flex flex-1 items-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">{t('auth.role.eyebrow')}</p>
            <h1 className="type-h1 mt-4">{t('auth.role.title')}</h1>
            <p className="type-lede mt-4">{t('auth.role.subtitle')}</p>
          </div>

          {error && (
            <Alert tone="danger" className="mx-auto mt-8 max-w-xl">
              {t(error)}
            </Alert>
          )}

          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {ROLES.map(({ role, key, icon: Icon }) => {
              const busy = pendingRole === role;
              return (
                <li key={role}>
                  <button
                    type="button"
                    onClick={() => handleChooseRole(role)}
                    disabled={pendingRole !== null}
                    aria-describedby={`role-${key}-desc`}
                    className={cn(
                      'group flex h-full w-full flex-col rounded-xl border bg-white p-6 text-start shadow-xs transition-[border-color,box-shadow]',
                      'hover:border-teal-600 hover:shadow-md disabled:cursor-not-allowed',
                      busy ? 'border-teal-600 ring-3 ring-teal-600/15' : 'border-line',
                      pendingRole && !busy && 'opacity-50'
                    )}
                  >
                    <span className="flex size-12 items-center justify-center rounded-lg bg-navy-900 text-teal-400">
                      <Icon aria-hidden="true" className="size-6" />
                    </span>
                    <span className="mt-5 text-xl font-bold text-navy-900">{t(`auth.role.${key}.title`)}</span>
                    <span id={`role-${key}-desc`} className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {t(`auth.role.${key}.description`)}
                    </span>
                    <span className="mt-5 flex-1 space-y-2.5">
                      {[1, 2].map((n) => (
                        <span key={n} className="flex items-start gap-2 text-sm text-ink">
                          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-teal-700" />
                          {t(`auth.role.${key}.point${n}`)}
                        </span>
                      ))}
                    </span>
                    <span className="mt-6 flex items-center justify-between border-t border-line pt-4 text-sm font-semibold text-teal-700">
                      {busy ? t('auth.role.saving') : t(`auth.role.${key}.cta`)}
                      {busy ? (
                        <Spinner className="size-4" />
                      ) : (
                        <ArrowRight aria-hidden="true" className="flip-rtl size-4" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-8 text-center text-sm text-ink-muted">{t('auth.role.note')}</p>
        </div>
      </main>
    </div>
  );
}
