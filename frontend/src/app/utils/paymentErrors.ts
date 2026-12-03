/**
 * ---------------------------------------------------------------------------
 * ERROR CODE DICTIONARY (machine-readable codes -> translation keys)
 * ---------------------------------------------------------------------------
 * Single mapping point between raw error codes produced by Stripe.js / our
 * backend and the user-facing messages, which live in the i18n dictionaries
 * under `payment.*` (English and Arabic).
 *
 * Developer-facing English logs live in `hooks/useDonation.ts` (console.error)
 * and on the backend controllers.
 * ---------------------------------------------------------------------------
 */

/** Generic fallback so the user is never left with an empty message. */
export const DEFAULT_ERROR_MESSAGE = "payment.default";

/** 1) Stripe CardElement field-level codes (onChange -> event.error.code) */
const CARD_ELEMENT_CODES = new Set([
  "incomplete_number",
  "invalid_number",
  "incomplete_expiry",
  "invalid_expiry_month_past",
  "invalid_expiry_year_past",
  "invalid_expiry_month",
  "invalid_expiry_year",
  "incomplete_cvc",
  "invalid_cvc",
  "incomplete_zip",
  "invalid_zip",
]);

/** 2) Stripe PaymentIntent confirmation errors (confirmCardPayment result) */
const STRIPE_PAYMENT_CODES = new Set([
  "card_declined",
  "expired_card",
  "incorrect_number",
  "incorrect_cvc",
  "incorrect_zip",
  "insufficient_funds",
  "lost_card",
  "stolen_card",
  "processing_error",
  "call_issuer",
  "pickup_card",
  "duplicate_transaction",
  "generic_decline",
  "fraudulent",
  "restricted_card",
  "invalid_amount",
  "testmode_limited_card",
  "authentication_required",
  "invalid_request_error",
  "api_error",
  "api_connection_error",
  "rate_limit_error",
  "stripe_js_network_error",
  "invalid_payment_method",
  "unexpected_state",
]);

/** 3) Backend response codes (returned as `code` from /api/donor/... endpoints) */
const BACKEND_CODES = new Set([
  "invalid_amount",
  "missing_fields",
  "payment_not_succeeded",
  "donor_not_found",
  "campaign_not_found",
  "campaign_inactive",
  "server_error",
  "validation_error",
]);

/** 4) HTTP status codes (used when the backend response has no `code`) */
const HTTP_STATUSES = new Set([400, 401, 403, 404, 429, 500]);

/** Map a CardElement error code -> translation key (null when unknown). */
export const getCardFieldError = (code: string | undefined | null): string | null => {
  if (!code) return null;
  return CARD_ELEMENT_CODES.has(code) ? `payment.card.${code}` : null;
};

/** Map a Stripe confirm error -> translation key (decline code first). */
export const getStripePaymentMessage = (
  error: { code?: string; decline_code?: string | null } | null | undefined
): string => {
  if (!error) return DEFAULT_ERROR_MESSAGE;
  if (error.decline_code && STRIPE_PAYMENT_CODES.has(error.decline_code)) return `payment.stripe.${error.decline_code}`;
  if (error.code && STRIPE_PAYMENT_CODES.has(error.code)) return `payment.stripe.${error.code}`;
  return DEFAULT_ERROR_MESSAGE;
};

/** Map a backend error response -> translation key (code, then HTTP status). */
export const getBackendErrorMessage = (code: string | undefined | null, status: number): string => {
  if (code && BACKEND_CODES.has(code)) return `payment.backend.${code}`;
  if (HTTP_STATUSES.has(status)) return `payment.http.${status}`;
  return DEFAULT_ERROR_MESSAGE;
};

/** Connection-level failures (no HTTP response at all). */
export const getNetworkErrorMessage = (): string => "payment.network";
