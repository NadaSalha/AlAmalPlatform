'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Mail, MailCheck } from 'lucide-react';
import { useOTP } from '../../../hooks/useOTP';
import { useMagicLink } from '../../../hooks/useMagicLink';
import ResendOTPButton from '../../../components/ResendOTPButton';
import { useI18n } from '@/i18n/I18nProvider';
import { AuthSplit } from '@/components/layout/AuthFrame';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { Alert } from '@/components/ui/Feedback';
import { LoadingBlock } from '@/components/ui/Spinner';
import { cn } from '@/lib/cn';

type Message = { message: string; color: 'red' | 'green' } | null;

export default function Login() {
  const { t } = useI18n();
  const [email, setEmail] = useState<string>('');
  const [error, setError] = useState<Message>(null);
  const [step, setStep] = useState<'email' | 'verify'>('email');
  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [verifyingLink, setVerifyingLink] = useState(false);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const { loading, handleSendOTP, handleVerify, resendOTP } = useOTP(email, code, setStep, inputsRef, setError);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'signup') setMode('signup');
    if (params.get('token')) setVerifyingLink(true);
  }, []);

  useMagicLink(setError, () => setVerifyingLink(false));

  // Auto-submit once all six digits are present.
  const complete = code.every((d) => d !== '');
  useEffect(() => {
    if (step === 'verify' && complete && !loading) void handleVerify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const setDigit = (index: number, value: string) => {
    const next = [...code];
    next[index] = value;
    setCode(next);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const val = e.target.value.replace(/\D/g, '');
    if (val.length > 1) {
      // Typed/auto-filled several digits into one box: distribute them.
      distribute(val, index);
      return;
    }
    setDigit(index, val);
    if (error?.color === 'red') setError(null);
    if (val && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const distribute = (digits: string, start = 0) => {
    const next = [...code];
    let i = start;
    for (const d of digits.slice(0, 6 - start)) next[i++] = d;
    setCode(next);
    inputsRef.current[Math.min(i, 5)]?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) inputsRef.current[index - 1]?.focus();
    if (e.key === 'ArrowLeft' && index > 0) inputsRef.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const digits = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!digits) return;
    e.preventDefault();
    distribute(digits, 0);
  };

  const backToEmail = () => {
    setStep('email');
    setCode(['', '', '', '', '', '']);
    setError(null);
  };

  const message = error && (
    <Alert tone={error.color === 'red' ? 'danger' : 'success'} className="mt-6">
      {t(error.message)}
    </Alert>
  );

  if (verifyingLink) {
    return (
      <AuthSplit>
        <div className="text-center">
          <LoadingBlock label={t('auth.magic.verifying')} className="py-6" />
          {message}
        </div>
      </AuthSplit>
    );
  }

  return (
    <AuthSplit>
      {step === 'email' ? (
        <div>
          <span className="flex size-12 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Mail aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-6 text-[1.75rem] font-bold tracking-tight text-navy-900">
            {mode === 'signup' ? t('auth.signup.title') : t('auth.signin.title')}
          </h1>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
            {mode === 'signup' ? t('auth.signup.subtitle') : t('auth.signin.subtitle')}
          </p>

          <form
            className="mt-8 space-y-5"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendOTP();
            }}
          >
            <Field label={t('auth.emailLabel')} hint={t('auth.emailHint')} error={error?.color === 'red' ? t(error.message) : undefined}>
              <Input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoFocus
                dir="ltr"
                className="rtl:text-right"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
              />
            </Field>
            <Button type="submit" size="lg" fullWidth loading={loading} loadingText={t('auth.sending')}>
              {t('auth.sendCode')}
            </Button>
          </form>

          <p className="mt-8 border-t border-line pt-6 text-sm text-ink-muted">
            {mode === 'signup' ? t('auth.signup.switchPrompt') : t('auth.signin.switchPrompt')}{' '}
            <button
              type="button"
              onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
              className="rounded-sm font-semibold text-teal-700 underline-offset-4 hover:underline"
            >
              {mode === 'signup' ? t('auth.signup.switchAction') : t('auth.signin.switchAction')}
            </button>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-ink-muted">{t('auth.passwordless')}</p>
        </div>
      ) : (
        <div>
          <button
            type="button"
            onClick={backToEmail}
            className="-ms-1 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-ink-muted hover:text-navy-900"
          >
            <ArrowLeft aria-hidden="true" className="flip-rtl size-4" />
            {t('auth.changeEmail')}
          </button>
          <span className="mt-6 flex size-12 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <MailCheck aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-6 text-[1.75rem] font-bold tracking-tight text-navy-900">{t('auth.verify.title')}</h1>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
            {t('auth.verify.subtitle')}{' '}
            <span className="font-semibold text-navy-900" dir="ltr">
              {email}
            </span>
          </p>

          <form
            className="mt-8"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              void handleVerify();
            }}
          >
            <fieldset>
              <legend className="mb-3 text-sm font-semibold text-navy-900">{t('auth.verify.codeLabel')}</legend>
              {/* Codes are always entered left-to-right, in both languages */}
              <div dir="ltr" className="flex justify-between gap-2">
                {code.map((num, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      inputsRef.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? 'one-time-code' : 'off'}
                    pattern="[0-9]*"
                    maxLength={index === 0 ? 6 : 1}
                    value={num}
                    aria-label={t('auth.verify.digitLabel', { n: index + 1 })}
                    onChange={(e) => handleChange(e, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    onFocus={(e) => e.target.select()}
                    className={cn(
                      'tabular h-14 w-full min-w-0 rounded-md border bg-white text-center text-xl font-bold text-navy-900 shadow-xs',
                      'focus:border-teal-600 focus:outline-none focus:ring-3 focus:ring-teal-600/15',
                      error?.color === 'red' ? 'border-danger-600' : 'border-line-strong'
                    )}
                  />
                ))}
              </div>
            </fieldset>
            <Button type="submit" size="lg" fullWidth className="mt-6" disabled={!complete} loading={loading} loadingText={t('auth.verifying')}>
              {t('auth.verify.submit')}
            </Button>
          </form>

          {message}

          <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-6 text-sm text-ink-muted">
            <span>{t('auth.verify.noCode')}</span>
            <ResendOTPButton username={email} onResend={resendOTP} setError={setError} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-ink-muted">{t('auth.verify.linkNote')}</p>
        </div>
      )}
    </AuthSplit>
  );
}
