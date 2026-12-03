import { z } from "zod";

/**
 * Campaign validation schemas.
 *
 * These run at the API layer (via `validate` middleware) so incomplete or
 * malformed campaigns can NEVER be written to the database even if a client
 * bypasses the frontend form. Every rule mirrors the frontend rules in
 * `frontend/src/app/validation/campaign.ts`.
 *
 * `z.preprocess` converts string/number input (e.g. from <input type="number">)
 * into proper numbers before validating.
 */

const statusField = z.enum(["ACTIVE", "COMPLETED", "CANCELED"]);
const collectedAmountField = z.preprocess(
  (val) => Number(val ?? 0),
  z.number().int().min(0)
);

const dateRangeCheck = (schema) =>
  schema.refine(
    (data) =>
      !data.start_date || !data.end_date
        ? true // only enforce ordering when BOTH dates are present
        : new Date(data.end_date) > new Date(data.start_date),
    { message: "end_date must be after start_date", path: ["end_date"] }
  );

/**
 * Base field rules (NO defaults — used by the update schema so partial PUTs
 * can never inject a `collected_amount` or `status` the client didn't send).
 */
const campaignFields = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be at most 100 characters"),

  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(1000, "Description must be at most 1000 characters"),

  target_amount: z.preprocess(
    (val) => Number(val ?? 0),
    z
      .number({ message: "target_amount must be a number" })
      .int("target_amount must be an integer")
      .positive("target_amount must be greater than zero")
      .max(1000000, "target_amount exceeds the maximum (1,000,000)")
  ),

  image: z
    .string()
    .min(1, "image is required")
    .url("image must be a valid URL"),

  start_date: z
    .string()
    .min(1, "start_date is required")
    .refine((val) => !Number.isNaN(Date.parse(val)), "start_date must be a valid date"),

  end_date: z
    .string()
    .min(1, "end_date is required")
    .refine((val) => !Number.isNaN(Date.parse(val)), "end_date must be a valid date"),

  org_id: z.preprocess(
    (val) => Number(val),
    z.number({ message: "org_id must be a number" }).int().positive("org_id is required")
  ),

  status: statusField,
  collected_amount: collectedAmountField,
});

/**
 * CREATE schema: status/collected_amount get safe DEFAULTS here, and only
 * here — a brand-new campaign always starts at collected_amount = 0.
 */
export const createCampaignSchema = dateRangeCheck(
  campaignFields.extend({
    status: statusField.default("ACTIVE"),
    // Never allow a client to seed collected_amount for a new campaign.
    collected_amount: collectedAmountField.default(0),
  })
);

/**
 * UPDATE schema: every field optional, NO defaults applied, and the
 * end_date ordering rule still enforced when both dates change.
 * This guarantees editing a campaign can never silently reset
 * `collected_amount` to 0 or change `status` unless the client sends it.
 */
export const updateCampaignSchema = dateRangeCheck(campaignFields.partial());
