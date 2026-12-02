import { z } from "zod";

import { emailValidationSchema } from "@ethberry/zod-rules";

export const subscribeSchema = z.object({
  email: emailValidationSchema,
});

export type SubscribeFormValues = z.infer<typeof subscribeSchema>;
