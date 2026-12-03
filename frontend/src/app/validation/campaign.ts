import { z } from "zod";

/**
 * Campaign form validation rules.
 * Single source of truth shared by the campaign form hook/component.
 * Messages are translation keys resolved with `t()` in the UI.
 * The SAME rules (English messages) are mirrored server-side in
 * `backend/src/validation/campaign.js` so the API can never accept
 * incomplete campaigns even if the form is bypassed.
 */

export const CAMPAIGN_STATUSES = ["ACTIVE", "COMPLETED", "CANCELED"] as const;

export const campaignFormSchema = z
  .object({
    /** Campaign title — required, trimmed, 3..100 chars. */
    title: z
      .string()
      .trim()
      .min(3, { message: "validation.campaign.titleMin" })
      .max(100, { message: "validation.campaign.titleMax" }),

    /** Campaign description — required, meaningful, 20..1000 chars. */
    description: z
      .string()
      .trim()
      .min(20, { message: "validation.campaign.descriptionMin" })
      .max(1000, { message: "validation.campaign.descriptionMax" }),

    /** Goal amount — required, positive integer dollars, <= 1,000,000. */
    target_amount: z.preprocess(
      (val) => Number(val ?? 0),
      z
        .number({ message: "validation.campaign.targetRequired" })
        .int({ message: "validation.campaign.targetInteger" })
        .min(1, { message: "validation.campaign.targetMin" })
        .max(1000000, { message: "validation.campaign.targetMax" })
    ),

    /** Start date — required ISO date string. */
    start_date: z.string().min(1, { message: "validation.campaign.startRequired" }),

    /** End date — required ISO date string. */
    end_date: z.string().min(1, { message: "validation.campaign.endRequired" }),

    /** Campaign status (defaults to ACTIVE). */
    status: z.enum(CAMPAIGN_STATUSES),
  })
  .refine(
    (data) =>
      !data.start_date || !data.end_date ? true : new Date(data.end_date) > new Date(data.start_date),
    {
      message: "validation.campaign.endAfterStart",
      path: ["end_date"],
    }
  );

export type CampaignFormValues = z.infer<typeof campaignFormSchema>;

/** Field keys that can carry inline errors in the form UI. */
export type CampaignField =
  | "title"
  | "description"
  | "target_amount"
  | "start_date"
  | "end_date"
  | "status"
  | "image";

export type CampaignFieldErrors = Partial<Record<CampaignField, string>>;
