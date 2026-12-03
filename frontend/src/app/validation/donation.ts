import { z } from "zod";

/**
 * Single source of truth for donation form validation rules.
 * Messages are translation keys resolved with `t()` in the UI.
 *
 * NOTE about card fields: the card number / expiry / CVV are collected by
 * Stripe's CardElement (PCI-safe iframe), so they are validated by Stripe.js
 * and surfaced through `CardElement.onChange` (event.error / event.complete)
 * with messages mapped in `utils/paymentErrors.ts`.
 */

export const AMOUNT_MIN = 1;
export const AMOUNT_MAX = 1000000;

export const donationSchema = z.object({
  amount: z
    .number({ message: "validation.donation.amountRequired" })
    .refine((value) => Number.isFinite(value), {
      message: "validation.donation.amountInvalid",
    })
    .min(AMOUNT_MIN, { message: "validation.donation.amountMin" })
    .max(AMOUNT_MAX, { message: "validation.donation.amountMax" })
    .refine(
      (value) => {
        const fraction = String(value).split(".")[1] ?? "";
        return fraction.length <= 2;
      },
      { message: "validation.donation.amountDecimals" }
    ),

  paymentMethod: z.enum(["card", "paypal"], {
    message: "validation.donation.methodRequired",
  }),
});

export type DonationFormData = z.infer<typeof donationSchema>;

export type PaymentMethod = DonationFormData["paymentMethod"];
