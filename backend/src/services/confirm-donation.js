import prisma from "../config/db.js";

/**
 * Helper to build a "known failure" error with an error code + status code so
 * the controller can return structured, machine-readable errors to the client.
 */
const paymentError = (message, code, statusCode) => {
  const err = new Error(message);
  err.code = code;
  err.statusCode = statusCode;
  return err;
};

/**
 * Persist a successful donation.
 *
 * SECURITY FIX: the donor profile is resolved from the authenticated user id
 * (req.user.id) instead of trusting a client-supplied donor_id. A malicious
 * client could previously POST any donor_id and credit a donation to someone
 * else's account.
 *
 * @param {number} userId - id of the authenticated user (JWT payload.id).
 * @param {number} campaignsId - campaign being donated to.
 * @param {number} amount - donation amount in dollars (major units).
 * @param {string} stripePaymentId - Stripe PaymentIntent id (pi_...).
 * @returns {Promise<{donation: object, updatedCampaign: object}>}
 */
export const confirmDonation = async (
  userId,
  campaignsId,
  amount,
  stripePaymentId
) => {
  // Resolve the donor profile from the authenticated user.
  const donor = await prisma.donor.findUnique({
    where: { user_id: userId },
  });

  if (!donor) {
    throw paymentError(
      "Donor profile not found for the authenticated user.",
      "donor_not_found",
      404
    );
  }

  // Make sure the campaign still exists and is still accepting donations.
  const campaign = await prisma.campaigns.findUnique({
    where: { id: Number(campaignsId) },
  });

  if (!campaign) {
    throw paymentError("Campaign not found.", "campaign_not_found", 404);
  }

  if (campaign.status !== "ACTIVE") {
    throw paymentError(
      "Campaign is no longer accepting donations.",
      "campaign_inactive",
      400
    );
  }

  // `amount` is stored as Int in the DB, so round to a whole number of dollars.
  // Prisma rejects floats for Int columns (this also used to crash the flow).
  const roundedAmount = Math.round(Number(amount));

  try {
    const donation = await prisma.donations.create({
      data: {
        donor_id: donor.id,
        campaigns_id: Number(campaignsId),
        amount: roundedAmount,
        paymentMethod: 'card',
        stripePaymentId,
      },
    });

    const updatedCampaign = await prisma.campaigns.update({
      where: { id: Number(campaignsId) },
      data: {
        collected_amount: {
          increment: roundedAmount,
        },
      },
    });

    return { donation, updatedCampaign };
  } catch (err) {
    // Developer-facing log with full payload context.
    console.error("[confirmDonation] failed", {
      userId,
      campaignsId,
      amount,
      roundedAmount,
      stripePaymentId,
      prismaError: err.message ?? null,
      errorCode: err.code ?? null,
    });
    throw err;
  }
};
