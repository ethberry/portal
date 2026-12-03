# Forms

The site's forms are built on the shared form packages and post to portal's own API routes.

## Stack

- `ApiProvider` of `@ethberry/provider-api` in `src/app/components/Providers.tsx`, with `baseUrl=""`: requests go to
  the site's own origin. No auth plugin: the routes are public.
- `FormWrapper` of `@ethberry/mui-form` in url mode (`url`, `method="POST"`): it validates with the zod schema, posts the
  values the inputs hold (not the schema's trimmed output), shows `successMessage` as a snackbar and maps a 400 onto
  the fields.
- Inputs of `@ethberry/mui-inputs-core` (`TextInput`, `TextArea`, `SelectInput`). They default to the standard variant
  and a vertical margin; portal's forms pass `variant="outlined"` and space the fields with a grid gap instead.
- Validation messages are i18n ids (`form.validations.<id>`, formatted with the field's label). Shared rules come from
  `@ethberry/zod-rules` (`emailValidationSchema`); the rest are written in the form's schema with the same ids.

## The API contract

The schema of a form is shared with its route, which parses the body with it.

- **400**: `{ statusCode, message: [{ property, constraints: { <id>: <id> } }], error }`, the class-validator shape of
  NestJS that provider-api reads. `<id>` is the schema message without `form.validations.`; one error per field, the
  first failed check (`src/app/api/validation.ts`, `badRequest`). A field the form does not render (a body that is not
  an object) shows in the form's server error line.
- **500**: `{ statusCode, message: "<snackbar id>" }`; the form shows `snackbar.<message>`.
- **201**: `{ success: true }`; the form shows its success snackbar.
- A request that never reaches the route (network) shows `snackbar.error`.

## Contact form (`/contact`)

- `src/app/contact/content.tsx`, schema `src/app/contact/schema.ts`, route `POST /api/contact`, table
  `contact_request`.
- Fields: `name` (required, 2–100), `email` (`emailValidationSchema`: required, an email, at most its own length
  limit), `company` (optional, up to 120), `budget` (optional: empty or a `Budget` value, the values of the table's
  check constraint; labels `enums.budget.<value>`, the empty option first, from `SelectInput`'s `emptyOptionLabel` with
  `pages.contact.budgetEmpty`), `message` (required, 20–4000).
  Labels are `pages.contact.fields.*`.
- `website` is a honeypot (`src/app/contact/honeypot`): hidden from people, `tabIndex=-1`; any value fails the
  schema, so a bot that fills it gets a 400 and nothing is stored.
- On success the route stores the row (empty `company` and `budget` as `null`), the form shows
  `snackbar.contactSuccess` and is emptied (it is mounted again with a new `key`, since `FormWrapper` resets to the
  submitted values). A database error answers 500 `contactError` → `snackbar.contactError`.
- The submit button reads `pages.contact.submit` / `pages.contact.submitting` and is disabled while the request runs.

## Newsletter form (footer)

- `src/app/components/footer/subscribe/index.tsx`, schema `subscribe/schema.ts`, route `POST /api/subscribe`, table
  `subscription` (unique `email`).
- One field, `email` (`emailValidationSchema`), shown without a label or hint; its errors name it with
  `form.labels.email`. The submit button (`form.buttons.submit`) sits next to the field and is disabled until the field
  is changed and while the request runs.
- On success the form shows `snackbar.subscriptionSuccess` and is emptied (mounted again with a new `key`). An email
  that is already subscribed is answered the same way: the unique violation is not an error. A database error answers
  500 `subscriptionError` → `snackbar.subscriptionError`.
