import { FC, useState } from "react";
import { FormattedMessage } from "react-intl";

import { TextInput } from "@ethberry/mui-inputs-core";

import { StyledBold } from "../../common/styled";
import { subscribeSchema, SubscribeFormValues } from "./schema";
import { Root, StyledButton, StyledEmailWrapper, StyledForm, StyledHeader, StyledSubmitWrapper } from "./styled";

const initialValues: SubscribeFormValues = {
  email: "",
};

export const Subscribe: FC = () => {
  // A subscription empties the field: a new key mounts a fresh form (FormWrapper resets to the submitted values).
  const [formKey, setFormKey] = useState(0);

  return (
    <Root>
      <StyledHeader>
        <FormattedMessage
          id="pages.landing.subscribe.title"
          values={{ b: chunks => <StyledBold key={"a"}>{chunks}</StyledBold> }}
        />
      </StyledHeader>
      <StyledForm
        key={formKey}
        url="/api/subscribe"
        method="POST"
        initialValues={initialValues}
        validationSchema={subscribeSchema}
        successMessage="snackbar.subscriptionSuccess"
        onSuccess={() => setFormKey(key => key + 1)}
        renderButtons={({ isPending, isDirty }) => (
          <StyledSubmitWrapper sx={{ xs: 12, sm: 6 }}>
            <StyledButton
              variant="contained"
              size="large"
              type="submit"
              color="primary"
              disabled={isPending || !isDirty}
              sx={{ width: "100%" }}
            >
              <FormattedMessage id="form.buttons.submit" />
            </StyledButton>
          </StyledSubmitWrapper>
        )}
      >
        <StyledEmailWrapper sx={{ xs: 12, sm: 6 }}>
          {/* No visible label or hint; the label (form.labels.email) still names the field in its error. */}
          <TextInput
            name="email"
            showLabel={false}
            placeholder=""
            variant="outlined"
            autoComplete="email"
            type="email"
            required
          />
        </StyledEmailWrapper>
      </StyledForm>
    </Root>
  );
};
