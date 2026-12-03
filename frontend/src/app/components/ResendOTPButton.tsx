'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '@/i18n/I18nProvider';

interface ResendOTPButtonProps {
  username: string;
  onResend: (username: string) => Promise<void>;
  setError: React.Dispatch<
    React.SetStateAction<{ message: string; color: 'red' | 'green' } | null>
  >;
}

/**
 * Resend control with the original client-side throttling:
 * 60s cooldown between sends, max 3 resends per hour.
 */
export default function ResendOTPButton({ username, onResend, setError }: ResendOTPButtonProps) {
  const { t, fmt } = useI18n();
  const [timer, setTimer] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const startCountdown = useCallback((seconds: number) => {
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    setTimer(seconds);
    intervalRef.current = window.setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) window.clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    const savedAttempts = parseInt(localStorage.getItem('otpAttempts') ?? '0');
    const lastSent = parseInt(localStorage.getItem('lastOtpSentAt') ?? '0');
    const now = Date.now();

    if (now - lastSent > 3600000) {
      localStorage.removeItem('otpAttempts');
      setAttempts(0);
    } else {
      setAttempts(savedAttempts);
    }

    if (now - lastSent < 60000) {
      startCountdown(60 - Math.floor((now - lastSent) / 1000));
    }
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [startCountdown]);

  const handleResend = async () => {
    const now = Date.now();
    const lastSent = parseInt(localStorage.getItem('lastOtpSentAt') ?? '0');

    if (attempts >= 3 && now - lastSent < 60 * 60 * 1000) {
      setError({ message: 'auth.errors.tooManyAttempts', color: 'red' });
      return;
    }
    if (now - lastSent < 60 * 1000) {
      setError({ message: 'auth.errors.waitBeforeResend', color: 'red' });
      return;
    }
    await onResend(username);

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    localStorage.setItem('otpAttempts', newAttempts.toString());
    localStorage.setItem('lastOtpSentAt', now.toString());
    startCountdown(60);
  };

  const disabled = timer > 0;
  return (
    <button
      type="button"
      onClick={handleResend}
      disabled={disabled}
      className="rounded-sm text-sm font-semibold text-teal-700 underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-ink-muted disabled:no-underline"
    >
      {disabled ? t('auth.resendIn', { seconds: fmt.number(timer) }) : t('auth.resend')}
    </button>
  );
}
