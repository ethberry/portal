import { FC } from "react";
import { useFormContext } from "react-hook-form";

import { StyledHoneypot } from "./styled";

// A field a person never sees and a bot fills in; the schema rejects any value in it.
export const Honeypot: FC = () => {
  const { register } = useFormContext();

  return (
    <StyledHoneypot aria-hidden="true">
      <label>
        Leave this field empty
        <input {...register("website")} autoComplete="off" tabIndex={-1} />
      </label>
    </StyledHoneypot>
  );
};
