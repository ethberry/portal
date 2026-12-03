"use client";

import { FC, useState } from "react";
import { Typography } from "@mui/material";
import { FormattedMessage, useIntl } from "react-intl";

import { SelectInput, TextArea, TextInput } from "@ethberry/mui-inputs-core";

import { Root } from "../components/common/styled";
import { Honeypot } from "./honeypot";
import { Budget, contactSchema, ContactFormValues } from "./schema";
import {
  StyledAction,
  StyledActions,
  StyledFields,
  StyledForm,
  StyledLayout,
  StyledSidebar,
  StyledSubmit,
} from "./styled";

const initialValues: ContactFormValues = {
  name: "",
  email: "",
  company: "",
  budget: "",
  message: "",
  website: "",
};

// The page's look: outlined fields with labels only (the core inputs default to the standard variant and to the
// shared form.placeholders.<name> hints).
const textProps = { variant: "outlined", placeholder: "" } as const;

export const ContactContent: FC = () => {
  const { formatMessage } = useIntl();
  // A sent request empties the form: a new key mounts a fresh one (FormWrapper resets to the submitted values).
  const [formKey, setFormKey] = useState(0);

  return (
    <Root>
      <Typography
        component="h1"
        sx={[
          theme => ({
            ...theme.typography.h4,
            lineHeight: "52px",
          }),
        ]}
      >
        <FormattedMessage id="pages.contact.title" />
      </Typography>
      <Typography sx={{ maxWidth: 720 }}>
        <FormattedMessage id="pages.contact.description" />
      </Typography>

      <StyledLayout>
        <StyledForm
          key={formKey}
          url="/api/contact"
          method="POST"
          initialValues={initialValues}
          validationSchema={contactSchema}
          successMessage="snackbar.contactSuccess"
          onSuccess={() => setFormKey(key => key + 1)}
          renderButtons={({ isPending }) => (
            <StyledSubmit disabled={isPending} size="large" type="submit" variant="contained">
              <FormattedMessage id={isPending ? "pages.contact.submitting" : "pages.contact.submit"} />
            </StyledSubmit>
          )}
        >
          <StyledFields>
            <TextInput
              {...textProps}
              name="name"
              label={formatMessage({ id: "pages.contact.fields.name" })}
              autoComplete="name"
              required
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <TextInput
              {...textProps}
              name="email"
              label={formatMessage({ id: "pages.contact.fields.email" })}
              autoComplete="email"
              type="email"
              required
            />
            <TextInput
              {...textProps}
              name="company"
              label={formatMessage({ id: "pages.contact.fields.company" })}
              autoComplete="organization"
              slotProps={{ htmlInput: { maxLength: 120 } }}
            />
            <SelectInput
              name="budget"
              label={formatMessage({ id: "pages.contact.fields.budget" })}
              options={Budget}
              // The budget is optional: an empty option ("") comes first.
              emptyOptionLabel={formatMessage({ id: "pages.contact.budgetEmpty" })}
              variant="outlined"
            />
          </StyledFields>

          <TextArea
            {...textProps}
            name="message"
            label={formatMessage({ id: "pages.contact.fields.message" })}
            minRows={6}
            required
            slotProps={{ htmlInput: { maxLength: 4000 } }}
          />

          <Honeypot />
        </StyledForm>

        <StyledSidebar elevation={0} variant="outlined">
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
            <FormattedMessage id="pages.contact.direct.title" />
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>
            <FormattedMessage id="pages.contact.direct.description" />
          </Typography>
          <StyledActions>
            <StyledAction component="a" href="mailto:sales@ethberry.io" variant="outlined">
              <FormattedMessage id="pages.contact.writeLetter" />
            </StyledAction>
            <StyledAction
              component="a"
              href="https://calendly.com/ethberry/30min"
              rel="noopener noreferrer"
              target="_blank"
              variant="outlined"
            >
              <FormattedMessage id="pages.contact.bookCall" />
            </StyledAction>
          </StyledActions>
        </StyledSidebar>
      </StyledLayout>
    </Root>
  );
};
