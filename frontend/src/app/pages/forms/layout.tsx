'use client';

import React from 'react';
import { Check, LogOut } from 'lucide-react';
import { useI18n } from '@/i18n/I18nProvider';
import { AuthTopBar } from '@/components/layout/AuthFrame';
import { useSignOut } from '@/components/layout/PortalShell';

/**
 * Onboarding frame: the user has verified their email and chosen a role;
 * this is the final step before their dashboard.
 */
export default function FormLayout({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const signOut = useSignOut();
  const steps = [t('onboarding.steps.verify'), t('onboarding.steps.role'), t('onboarding.steps.profile')];

  return (
    <div className="min-h-dvh bg-canvas">
      <div className="border-b border-line bg-white">
        <AuthTopBar>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-semibold text-ink-muted hover:bg-navy-50 hover:text-navy-900"
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">{t('portal.signOut')}</span>
          </button>
        </AuthTopBar>
      </div>
      <nav aria-label={t('onboarding.progress')} className="border-b border-line bg-white">
        <ol className="mx-auto flex max-w-3xl items-center gap-2 overflow-x-auto px-4 py-3 sm:gap-4 sm:px-8">
          {steps.map((label, i) => {
            const done = i < 2;
            return (
              <li key={label} className="flex shrink-0 items-center gap-2 sm:gap-4">
                <span className="flex items-center gap-2" aria-current={!done ? 'step' : undefined}>
                  <span
                    className={
                      done
                        ? 'flex size-6 items-center justify-center rounded-full bg-teal-700 text-white'
                        : 'flex size-6 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white'
                    }
                  >
                    {done ? <Check aria-hidden="true" className="size-3.5" /> : i + 1}
                  </span>
                  {/* Completed steps show only their check mark on phones */}
                  <span className={done ? 'sr-only text-sm text-ink-muted sm:not-sr-only' : 'text-sm font-semibold text-navy-900'}>
                    {label}
                    {done && <span className="sr-only"> ({t('onboarding.completed')})</span>}
                  </span>
                </span>
                {i < steps.length - 1 && <span aria-hidden="true" className="h-px w-4 bg-line-strong sm:w-12" />}
              </li>
            );
          })}
        </ol>
      </nav>
      <main id="main" className="px-4 py-10 sm:px-8 sm:py-14">
        {children}
      </main>
    </div>
  );
}
