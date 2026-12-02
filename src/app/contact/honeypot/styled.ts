import { styled } from "@mui/material/styles";

export const StyledHoneypot = styled("div")({
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
});
