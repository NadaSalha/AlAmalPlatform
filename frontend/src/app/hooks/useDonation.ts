'use client';
import { useState } from 'react';
import { toast } from 'sonner';
import type {
  Stripe,
  StripeCardElement,
  StripeCardElementChangeEvent,
} from '@stripe/stripe-js';
import { donationSchema, DonationFormData } from '@/app/validation/donation';
import { useI18n } from '@/i18n/I18nProvider';
import {
  getCardFieldError,
  getStripePaymentMessage,
  getBackendErrorMessage,
  getNetworkErrorMessage,
  DEFAULT_ERROR_MESSAGE,
} from '@/app/utils/paymentErrors';

/** Per-field validation errors (translation keys) shown under each input. */
export interface DonationFieldErrors {
  amount?: string;
  card?: string;
}

/** Live state of Stripe's CardElement (number / expiry / CVV). */
export interface CardFieldState {
  empty: boolean;
  complete: boolean;
  errorCode: string | null;
}

export interface DonationResult {
  success: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * ---------------------------------------------------------------------------
 * Developer-facing logging helper (English).
 * Centralizes payment logs with status codes / error types / payload context
 * so debugging is a single place.
 * ---------------------------------------------------------------------------
 */
const logPayment = (step: string, context: Record<string, unknown>) => {
  console.error(`[Payment] ${step}`, {
    timestamp: new Date().toISOString(),
    ...context,
  });
};

export const useDonationForm = () => {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<DonationFieldErrors>({});
  const [cardState, setCardState] = useState<CardFieldState>({
    empty: true,
    complete: false,
    errorCode: null,
  });

  const setFieldError = (field: keyof DonationFieldErrors, message?: string) => {
    setErrors((prev) => ({ ...prev, [field]: message }));
  };

  /** Validate the amount field. Returns a translation key or null when valid. */
  const validateAmount = (value: number | ''): string | null => {
    if (value === '' || value === null || Number.isNaN(Number(value))) {
      return 'validation.donation.amountRequired';
    }
    const parsed = donationSchema.shape.amount.safeParse(Number(value));
    return parsed.success ? null : parsed.error.issues[0].message;
  };

  /**
   * Live card validation (Stripe CardElement onBlur/onChange feedback).
   * event.error carries Stripe's field-level code (e.g. `incomplete_number`);
   * we map it to a translation key per field.
   */
  const onCardChange = (event: StripeCardElementChangeEvent) => {
    const code = event.error?.code ?? null;
    setCardState({
      empty: event.empty,
      complete: event.complete,
      errorCode: code,
    });

    const message = code ? getCardFieldError(code) : null;
    if (message) {
      setFieldError('card', message);
    } else if (event.complete || event.empty) {
      setFieldError('card', undefined);
    }
  };

  /**
   * Full donation flow:
   *   1) client-side validation (amount + card)
   *   2) create PaymentIntent (backend)
   *   3) confirm card payment via Stripe.js
   *   4) confirm + record donation (backend verifies status with Stripe)
   */
  const handleDonate = async (
    data: DonationFormData,
    campaignId: number,
    cardElement: StripeCardElement | null,
    stripe: Stripe | null
  ): Promise<DonationResult> => {
    setLoading(true);

    // ---- 1) Client-side validation: amount --------------------------------
    const parsed = donationSchema.safeParse(data);
    if (!parsed.success) {
      const message = parsed.error.issues[0].message;
      setFieldError('amount', message);
      toast.error(t(message));
      setLoading(false);
      return { success: false };
    }
    setFieldError('amount', undefined);

    // ---- 1b) Client-side validation: card + Stripe readiness ---------------
    if (!stripe) {
      const message = 'payment.notReady';
      setFieldError('card', message);
      toast.error(t(message));
      setLoading(false);
      return { success: false };
    }
    if (!cardElement) {
      const message = 'payment.cardRequired';
      setFieldError('card', message);
      toast.error(t(message));
      setLoading(false);
      return { success: false };
    }
    if (!cardState.complete) {
      const message =
        'payment.cardIncomplete';
      setFieldError('card', message);
      toast.error(t(message));
      setLoading(false);
      return { success: false };
    }

    const amount = data.amount;

    try {
      // ---- 2) Create the PaymentIntent via our backend --------------------
      const createRes = await fetch(`${API_URL}/api/donor/create-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          amount,
          campaigns_id: campaignId,
        }),
      });

      const createData = await createRes.json();

      if (!createRes.ok) {
        const userMessage = getBackendErrorMessage(
          createData.code,
          createRes.status
        );
        logPayment('create-payment failed', {
          httpStatus: createRes.status,
          backendCode: createData.code ?? null,
          backendType: createData.type ?? null,
          message: createData.message ?? null,
          payload: { amount, campaignId },
        });
        setFieldError('amount', userMessage);
        toast.error(t(userMessage));
        return { success: false };
      }

      // ---- 3) Confirm the payment in the browser with Stripe.js ------------
      const paymentResult = await stripe.confirmCardPayment(
        createData.clientSecret,
        { payment_method: { card: cardElement } }
      );

      if (paymentResult.error) {
        const userMessage = getStripePaymentMessage(paymentResult.error);
        logPayment('confirmCardPayment failed', {
          errorCode: paymentResult.error.code ?? null,
          declineCode: paymentResult.error.decline_code ?? null,
          message: paymentResult.error.message ?? null,
          paymentIntentId: createData.paymentIntentId ?? null,
        });
        setFieldError('card', userMessage);
        toast.error(t(userMessage));
        return { success: false };
      }

      if (paymentResult.paymentIntent.status !== 'succeeded') {
        const userMessage = DEFAULT_ERROR_MESSAGE;
        logPayment('confirmCardPayment not succeeded', {
          paymentIntentStatus: paymentResult.paymentIntent.status,
          paymentIntentId: createData.paymentIntentId ?? null,
        });
        setFieldError('card', userMessage);
        toast.error(t(userMessage));
        return { success: false };
      }

      // ---- 4) Record the donation (backend re-verifies with Stripe) -------
      const confirmRes = await fetch(
        `${API_URL}/api/donor/confirm-donation`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            campaigns_id: campaignId,
            amount,
            stripePaymentId: paymentResult.paymentIntent.id,
          }),
        }
      );

      const confirmData = await confirmRes.json();

      if (!confirmRes.ok) {
        const userMessage = getBackendErrorMessage(
          confirmData.code,
          confirmRes.status
        );
        logPayment('confirm-donation failed', {
          httpStatus: confirmRes.status,
          backendCode: confirmData.code ?? null,
          backendType: confirmData.type ?? null,
          message: confirmData.message ?? null,
          payload: {
            campaignId,
            amount,
            stripePaymentId: paymentResult.paymentIntent.id,
          },
        });
        toast.error(t(userMessage));
        return { success: false };
      }

      // Success — clear any stale field errors.
      setFieldError('amount', undefined);
      setFieldError('card', undefined);
      return { success: true };
    } catch (err) {
      const userMessage = getNetworkErrorMessage();
      logPayment('unhandled network error', {
        name: err instanceof Error ? err.name : null,
        message: err instanceof Error ? err.message : String(err),
      });
      toast.error(t(userMessage));
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    errors,
    cardState,
    validateAmount,
    onCardChange,
    handleDonate,
    setFieldError,
    clearErrors: () => setErrors({}),
  };
};
