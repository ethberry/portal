import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { z } from "zod";

import { ApiError, type IApiErrorBody } from "@ethberry/provider-api";
import { emailValidationSchema } from "@ethberry/zod-rules";

import { badRequest } from "./validation.ts";

// The schemas of the forms are written like this one: i18n ids as messages, several checks on one field.
const schema = z.object({
  name: z.string().min(1, "form.validations.valueMissing").min(2, "form.validations.tooShort"),
  email: emailValidationSchema,
  website: z.string().max(0, "form.validations.whitelistValidation"),
});

// What the form shows on each field: the 400 read the way provider-api reads it in the browser.
const fieldErrors = async (values: unknown): Promise<Record<string, string>> => {
  const result = schema.safeParse(values);
  assert.equal(result.success, false);
  const response = badRequest(result.error);
  const body = (await response.json()) as IApiErrorBody;
  const error = ApiError.fromBody(body, response.status);
  assert.equal(response.status, 400);
  assert.equal(error.message, "badRequest");
  return error.getLocalizedValidationErrors();
};

void describe("badRequest", () => {
  void it("maps every invalid field to its form.validations id", async () => {
    const errors = await fieldErrors({ name: "a", email: "not-an-email", website: "http://spam" });
    assert.deepEqual(errors, {
      name: "form.validations.tooShort",
      email: "form.validations.patternMismatch",
      website: "form.validations.whitelistValidation",
    });
  });

  void it("keeps the first failed check of a field, as the form does", async () => {
    const errors = await fieldErrors({ name: "", email: "", website: "" });
    assert.deepEqual(errors, {
      name: "form.validations.valueMissing",
      email: "form.validations.valueMissing",
    });
  });
});
