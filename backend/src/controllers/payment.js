import { createPayment, retrievePaymentIntent } from "../services/stripe.js";
import { confirmDonation } from "../services/confirm-donation.js";

/**
 * ---------------------------------------------------------------------------
 * DUAL-LAYER ERROR HANDLING CONTRACT
 * ---------------------------------------------------------------------------
 * - Every response carries `{ message, code, type }` so the frontend can map
 *   `code` to a user-friendly Arabic message via its error dictionary.
 * - Every failure is logged to the console with the full developer context
 *   (status code, Stripe error type/code, decline code, and request payload).
 * ---------------------------------------------------------------------------
 */

const AMOUNT_MIN = 1;
const AMOUNT_MAX = 1000000;

/**
 * Validate a donation amount (major currency units).
 * @param {unknown} amount
 * @returns {string | null} validation error message, or null when valid.
 */
const validateAmount = (amount) => {
  const numeric = Number(amount);

  if (amount === undefined || amount === null || amount === "") {
    return "Missing required fields";
  }
  if (!Number.isFinite(numeric)) {
    return "Amount must be a number";
  }
  if (numeric < AMOUNT_MIN) {
    return `Amount must be at least ${AMOUNT_MIN}`;
  }
  if (numeric > AMOUNT_MAX) {
    return `Amount exceeds the maximum allowed (${AMOUNT_MAX})`;
  }
  return null;
};

/**
 * Normalize an unknown thrown error into a structured error object.
 * Prefers Stripe's own status/type codes; falls back to generic values.
 */
const normalizeError = (err) => ({
  status: err?.statusCode ?? 500,
  code: err?.code ?? err?.type ?? "server_error",
  message: err?.message ?? "Unexpected server error",
});

/**
 * POST /api/donor/create-payment
 * Body: { amount }
 * Creates a Stripe PaymentIntent and returns its client_secret so the browser
 * can confirm the payment with the Stripe.js CardElement.
 */
const handleCreatePayment = async (req, res) => {
  const { amount } = req.body || {};

  const validationMessage = validateAmount(amount);
  if (validationMessage) {
    // Developer log: validation rejected before touching Stripe.
    console.error("[Payment:create-payment] validation failed", {
      userId: req.user?.id,
      amount,
      reason: validationMessage,
    });
    return res.status(400).json({
      message: validationMessage,
      code: "invalid_amount",
      type: "validation_error",
    });
  }

  try {
    const { paymentIntent } = await createPayment(amount);

    // Developer log (success path, useful for tracing).
    console.log("[Payment:create-payment] PaymentIntent created", {
      userId: req.user?.id,
      paymentIntentId: paymentIntent.id,
      amountCents: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
    });

    res.status(200).json({
      message: "Payment created successfully",
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (err) {
    const { status, code, message } = normalizeError(err);

    // Developer-facing log with the full Stripe context.
    console.error("[Payment:create-payment] failed", {
      userId: req.user?.id,
      requestedAmount: amount,
      httpStatus: status,
      code,
      stripeErrorType: err?.type ?? null,
      stripeDeclineCode: err?.decline_code ?? null,
      message,
    });

    res.status(status).json({
      message,
      code,
      type: err?.type ?? "server_error",
    });
  }
};

/**
 * POST /api/donor/confirm-donation
 * Body: { campaigns_id, amount, stripePaymentId }
 *
 * Called AFTER the browser has confirmed the PaymentIntent with Stripe.js.
 * SECURITY FIX: this endpoint re-verifies the PaymentIntent status directly
 * with Stripe (server-to-server). If the payment is not `succeeded` the
 * donation is NOT recorded — this prevents forged/fake donations and the
 * case where the client lies about a successful payment.
 */
const handleConfirmDonation = async (req, res) => {
  const { campaigns_id, amount, stripePaymentId } = req.body || {};

  if (!campaigns_id || amount === undefined || !stripePaymentId) {
    console.error("[Payment:confirm-donation] missing fields", {
      userId: req.user?.id,
      body: { campaigns_id, amount, stripePaymentId },
    });
    return res.status(400).json({
      message: "Missing required fields",
      code: "missing_fields",
      type: "validation_error",
    });
  }

  try {
    // 1) Authoritative verification of the payment with Stripe.
    const paymentIntent = await retrievePaymentIntent(stripePaymentId);

    if (paymentIntent.status !== "succeeded") {
      // Developer log: client claimed success but Stripe disagrees.
      console.error("[Payment:confirm-donation] PaymentIntent not succeeded", {
        userId: req.user?.id,
        paymentIntentId: stripePaymentId,
        status: paymentIntent.status,
        lastError: paymentIntent.last_payment_error ?? null,
        claimedAmount: amount,
      });
      return res.status(400).json({
        message: "Payment has not been completed successfully",
        code: "payment_not_succeeded",
        type: "payment_error",
        paymentStatus: paymentIntent.status,
      });
    }

    // 2) Record the donation server-side (donor is resolved from the JWT user).
    const result = await confirmDonation(
      req.user.id,
      campaigns_id,
      amount,
      stripePaymentId
    );

    console.log("[Payment:confirm-donation] donation recorded", {
      userId: req.user?.id,
      donationId: result.donation.id,
      campaignId: campaigns_id,
      amount: result.donation.amount,
      paymentIntentId: stripePaymentId,
    });

    res.status(200).json({
      message: "Donation confirmed successfully",
      donation: result.donation,
      updatedCampaign: result.updatedCampaign,
    });
  } catch (err) {
    const { status, code, message } = normalizeError(err);

    console.error("[Payment:confirm-donation] failed", {
      userId: req.user?.id,
      campaigns_id,
      amount,
      stripePaymentId,
      httpStatus: status,
      code,
      message,
    });

    res.status(status).json({
      message,
      code,
      type: err?.type ?? "server_error",
    });
  }
};

export { handleCreatePayment, handleConfirmDonation };
