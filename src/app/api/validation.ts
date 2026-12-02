import type { z } from "zod";

const PREFIX = "form.validations.";

interface IValidationError {
  property: string;
  constraints: Record<string, string>;
}

// The 400 body the form packages map onto the fields. @ethberry/provider-api reads the class-validator shape of
// NestJS: `message` is a list of { property, constraints }, and the first constraint's value `<id>` becomes the
// `form.validations.<id>` message. The schemas' messages are those full ids; one error per field, the first.
const validationErrors = (error: z.ZodError): IValidationError[] =>
  error.issues.reduce<IValidationError[]>((errors, issue) => {
    const property = issue.path.join(".");
    if (errors.some(e => e.property === property)) {
      return errors;
    }
    const id = issue.message.replace(PREFIX, "");
    return [...errors, { property, constraints: { [id]: id } }];
  }, []);

export const badRequest = (error: z.ZodError): Response =>
  Response.json({ statusCode: 400, message: validationErrors(error), error: "Bad Request" }, { status: 400 });
