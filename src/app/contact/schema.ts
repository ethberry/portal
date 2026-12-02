import { z } from "zod";

import { emailValidationSchema } from "@ethberry/zod-rules";

// The values of the contact_request.budget check constraint.
export enum Budget {
  UNDER_10K = "under-10k",
  FROM_10K_TO_25K = "10k-25k",
  FROM_25K_TO_50K = "25k-50k",
  FROM_50K = "50k-plus",
  NOT_SURE = "not-sure",
}

// The messages are i18n ids: the form shows them on the fields, and /api/contact sends them back in a 400.
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "form.validations.valueMissing")
    .min(2, "form.validations.tooShort")
    .max(100, "form.validations.tooLong"),
  email: emailValidationSchema,
  company: z.string().trim().max(120, "form.validations.tooLong"),
  budget: z.union([z.enum(Budget), z.literal("")], "form.validations.badInput"),
  message: z
    .string()
    .trim()
    .min(1, "form.validations.valueMissing")
    .min(20, "form.validations.tooShort")
    .max(4000, "form.validations.tooLong"),
  // The honeypot: a person never sees it, a bot fills it in.
  website: z.string().max(0, "form.validations.whitelistValidation"),
});

export type ContactFormValues = z.infer<typeof contactSchema>;
