import Stripe from 'stripe';

/**
 * Stripe client.
 * NOTE: never use the SDK default constructor without a key check — a missing
 * STRIPE_SECRET_KEY produces a confusing "You did not provide an API key" error
 * on every call. Fail fast and log clearly instead.
 */
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

if (!STRIPE_SECRET_KEY) {
  console.error(
    '[Stripe] STRIPE_SECRET_KEY is missing from the environment. ' +
      'PaymentIntent creation will fail until it is set in backend/.env'
  );
}

const stripe = new Stripe(STRIPE_SECRET_KEY);

/**
 * Convert a user-supplied amount (major currency units, e.g. USD) into the
 * minor units Stripe requires (cents).
 *
 * CRITICAL FIX: `amount * 100` is NOT safe in JavaScript because of floating
 * point arithmetic. Example: `0.07 * 100 === 7.000000000000001`.
 * Stripe rejects non-integer amounts with `parameter_integer_expected`,
 * which was one of the main causes of the payment failing.
 * `Math.round` guarantees a clean integer number of cents.
 */
export const toMinorUnits = (amount) => Math.round(Number(amount) * 100);

/**
 * Create a Stripe PaymentIntent for a donation.
 * @param {number} amount - amount in major units (USD dollars).
 * @returns {Promise<{paymentIntent: import('stripe').Stripe.PaymentIntent}>}
 */
export const createPayment = async (amount) => {
  const cents = toMinorUnits(amount);

  // Guard against NaN / non-positive amounts before hitting the Stripe API.
  if (!Number.isFinite(cents) || cents <= 0) {
    const err = new Error('Amount must be a positive number.');
    err.code = 'invalid_amount';
    err.statusCode = 400;
    throw err;
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: cents,
      currency: 'usd',
      payment_method_types: ['card'],
    });

    return { paymentIntent };
  } catch (err) {
    // Developer-facing log with the exact context needed to debug quickly.
    console.error('[Stripe:createPayment] failed', {
      requestedAmount: amount,
      cents,
      httpStatus: err.statusCode ?? null,
      errorType: err.type ?? null,
      stripeCode: err.code ?? null,
      declineCode: err.decline_code ?? null,
      message: err.message ?? null,
    });
    throw err;
  }
};

/**
 * Retrieve a PaymentIntent from Stripe (used server-side to AUTHORITATIVELY
 * verify a payment succeeded before we record the donation in our DB).
 * Never trust the client when it claims a payment was successful.
 *
 * @param {string} paymentIntentId - Stripe PaymentIntent id (pi_...).
 * @returns {Promise<import('stripe').Stripe.PaymentIntent>}
 */
export const retrievePaymentIntent = async (paymentIntentId) => {
  try {
    return await stripe.paymentIntents.retrieve(paymentIntentId);
  } catch (err) {
    console.error('[Stripe:retrievePaymentIntent] failed', {
      paymentIntentId,
      httpStatus: err.statusCode ?? null,
      errorType: err.type ?? null,
      stripeCode: err.code ?? null,
      message: err.message ?? null,
    });
    throw err;
  }
};
