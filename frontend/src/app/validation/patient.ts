import { z } from "zod";

/**
 * Patient registration / edit rules. Messages are translation keys.
 * The rules themselves (ranges, formats) are unchanged from the original
 * schema so client and server validation stay aligned.
 */
export const patientSchema = z.object({
  name: z.string().trim().min(1, "validation.patient.nameRequired"),
  Phone: z
    .string()
    .min(9, "validation.patient.phoneMin")
    .max(15, "validation.patient.phoneMax")
    .regex(/^[0-9+\-()\s]+$/, "validation.patient.phoneFormat"),
  age: z
    .number({ error: "validation.patient.ageRequired" })
    .int("validation.patient.ageInteger")
    .min(5, "validation.patient.ageMin")
    .max(40, "validation.patient.ageMax"),

  gender: z.enum(["MALE", "FEMALE"], { message: "validation.patient.genderRequired" }),

  city: z.string().min(1, "validation.patient.cityRequired"),
  disability_type: z.enum(
    ["RIGHT_ARM", "LEFT_ARM", "RIGHT_LEG", "LEFT_LEG", "RIGHT_HAND", "LEFT_HAND", "RIGHT_FOOT", "LEFT_FOOT"],
    { message: "validation.patient.typeRequired" }
  ),
  disability_percentage: z
    .number({ error: "validation.patient.percentRequired" })
    .int("validation.patient.percentInteger")
    .min(1, "validation.patient.percentMin")
    .max(100, "validation.patient.percentMax"),

  medical_reports_url: z
    .instanceof(File, { message: "validation.patient.reportRequired" })
    .refine((file) => file.size > 0, { message: "validation.patient.reportEmpty" })
    .refine((file) => file.type === "application/pdf" || file.type.startsWith("image/"), {
      message: "validation.patient.reportType",
    })
    .optional(),
});

export type PatientFormData = z.infer<typeof patientSchema>;
