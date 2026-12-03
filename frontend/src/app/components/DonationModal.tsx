'use client';

import React, { useState } from 'react';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { CreditCard, Lock } from 'lucide-react';
import { useDonationForm } from '../hooks/useDonation';
import type { DonationFormData, PaymentMethod } from '../validation/donation';
import { useI18n } from '@/i18n/I18nProvider';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Field, Input } from '@/components/ui/Field';
import { SuccessState } from '@/components/ui/Feedback';
import { cn } from '@/lib/cn';

const PRESETS = [10, 25, 50, 100];

/**
 * Donation form (amount + Stripe CardElement).
 * Card details are entered only inside Stripe's PCI-compliant iframe and are
 * never seen or stored by AlAmal. Success is shown only after the backend has
 * confirmed and recorded the donation.
 */
export function DonationForm({
  campaignId,
  campaignTitle,
  onDonationSuccess,
  onDone,
  doneLabel,
}: {
  campaignId: number;
  campaignTitle: string;
  onDonationSuccess?: () => void;
  /** Shown on the success screen (e.g. close the dialog). */
  onDone?: () => void;
  doneLabel?: string;
}) {
  const { t, fmt } = useI18n();
  const [method] = useState<PaymentMethod>('card');
  const [amount, setAmount] = useState<number | ''>('');
  const [donated, setDonated] = useState<number | null>(null);
  const { loading, errors, validateAmount, onCardChange, handleDonate, setFieldError } = useDonationForm();

  const stripe = useStripe();
  const elements = useElements();
  const stripeReady = Boolean(stripe && elements);

  const handleAmountChange = (value: number | '') => {
    setAmount(value);
    if (value !== '' && validateAmount(value) === null) setFieldError('amount', undefined);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountError = validateAmount(amount);
    if (amountError) {
      setFieldError('amount', amountError);
      return;
    }
    setFieldError('amount', undefined);

    const cardElement = elements?.getElement(CardElement) ?? null;
    const data: DonationFormData = { amount: Number(amount), paymentMethod: method };
    const result = await handleDonate(data, campaignId, cardElement, stripe);
    if (!result.success) return;

    setDonated(Number(amount));
    setAmount('');
    onDonationSuccess?.();
  };

  if (donated !== null) {
    return (
      <SuccessState
        title={t('donate.successTitle')}
        description={t('donate.successBody', { amount: fmt.currency(donated), campaign: campaignTitle })}
        action={
          <>
            <Button variant="outline" onClick={() => setDonated(null)}>
              {t('donate.again')}
            </Button>
            {onDone && <Button onClick={onDone}>{doneLabel ?? t('common.done')}</Button>}
          </>
        }
      />
    );
  }

  const presetActive = (v: number) => amount !== '' && Number(amount) === v;

  return (
    <form id={`donate-${campaignId}`} noValidate onSubmit={onSubmit} className="space-y-6">
      <fieldset>
        <legend className="text-sm font-semibold text-navy-900">{t('donate.chooseAmount')}</legend>
        <div className="mt-3 grid grid-cols-4 gap-2" role="radiogroup" aria-label={t('donate.presets')}>
          {PRESETS.map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={presetActive(v)}
              onClick={() => handleAmountChange(v)}
              className={cn(
                'tabular h-11 rounded-md border text-sm font-bold transition-colors',
                presetActive(v)
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-line-strong bg-white text-navy-900 hover:border-navy-200 hover:bg-navy-50'
              )}
            >
              {fmt.currency(v)}
            </button>
          ))}
        </div>
      </fieldset>

      <Field label={t('donate.customAmount')} error={errors.amount && t(errors.amount, { min: 1, max: fmt.number(1000000) })}>
        <Input
          type="number"
          min="1"
          step="0.01"
          inputMode="decimal"
          placeholder="0"
          className="tabular"
          leadingIcon={<span className="text-sm font-bold">$</span>}
          trailingAddon="USD"
          value={amount}
          onChange={(e) => handleAmountChange(e.target.value === '' ? '' : Number(e.target.value))}
          onBlur={() => setFieldError('amount', validateAmount(amount) ?? undefined)}
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <span className="flex items-center justify-between text-sm font-semibold text-navy-900">
          <span id={`card-label-${campaignId}`}>{t('donate.cardDetails')}</span>
          <span className="flex items-center gap-1 text-xs font-medium text-ink-muted">
            <CreditCard aria-hidden="true" className="size-3.5" />
            {t('donate.cardOnly')}
          </span>
        </span>
        {/* Card fields render inside Stripe's iframe; numbers are always LTR. */}
        <div
          dir="ltr"
          aria-labelledby={`card-label-${campaignId}`}
          className={cn(
            'rounded-md border bg-white px-3.5 py-3.5 shadow-xs transition-[border-color,box-shadow] focus-within:ring-3',
            errors.card
              ? 'border-danger-600 focus-within:ring-danger-600/15'
              : 'border-line-strong focus-within:border-teal-600 focus-within:ring-teal-600/15'
          )}
        >
          <CardElement
            options={{
              hidePostalCode: true,
              style: {
                base: {
                  fontSize: '16px',
                  color: '#1E2933',
                  fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
                  '::placeholder': { color: '#87939C' },
                },
                invalid: { color: '#B42318' },
              },
            }}
            onChange={onCardChange}
          />
        </div>
        {errors.card && (
          <p role="alert" className="text-[0.8125rem] font-medium text-danger-700">
            {t(errors.card)}
          </p>
        )}
        {!stripeReady && (
          <p role="status" className="text-[0.8125rem] text-ink-muted">
            {t('donate.preparing')}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={!stripeReady}
        loading={loading}
        loadingText={t('donate.processing')}
        leadingIcon={<Lock className="size-4" aria-hidden="true" />}
      >
        {amount !== '' && Number(amount) > 0
          ? t('donate.submitAmount', { amount: fmt.currency(Number(amount)) })
          : t('donate.submit')}
      </Button>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
        <Lock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
        {t('campaigns.secureNote')}
      </p>
    </form>
  );
}

interface DonateModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignTitle: string;
  campaignId: number;
  /** Called after a successful donation so the parent can refresh campaign data. */
  onDonationSuccess?: () => void;
}

/** Donation form in an accessible dialog. */
export default function DonationModal({ isOpen, onClose, campaignTitle, campaignId, onDonationSuccess }: DonateModalProps) {
  const { t } = useI18n();
  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      size="sm"
      title={t('donate.title')}
      description={campaignTitle}
    >
      {isOpen && (
        <DonationForm
          key={campaignId}
          campaignId={campaignId}
          campaignTitle={campaignTitle}
          onDonationSuccess={onDonationSuccess}
          onDone={onClose}
        />
      )}
    </Dialog>
  );
}
