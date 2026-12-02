# 0002. Portal keeps its own MUI theme

## Context

The kit's `mui` rule says the theme comes from the shared theme provider (emotion cache with RTL support,
`StyledEngineProvider injectFirst`, `ThemeProvider`, `CssBaseline`), apps only pass palettes and options, and light / dark
mode is the theme type in the store.

Portal is the public company site, not an app built on the shared packages. Its design is built on its own theme:

- `src/app/theme.ts`: one light palette (primary `#4286f5`, paper `#f5f5f5`, text `#272a30`), `cssVariables: true`,
  Roboto through `next/font` (`--font-roboto`);
- `src/app/components/Providers.tsx`: `AppRouterCacheProvider` from `@mui/material-nextjs` (the emotion cache for the
  Next.js App Router), `ThemeProvider`, `CssBaseline`;
- the layout (`src/app/styled.ts`), header and footer use these values and fixed brand colors of the design.

There is no dark mode and no right-to-left language on the site.

## Decision

Portal keeps its own theme and theme setup, for good (the owner's decision of 2026-12-02). The shared theme provider of
the `mui` rule does not apply here: no shared theme package, no store-driven light / dark switch, no RTL cache.

The rest of the `mui` rule still applies: `styled.ts` next to the component, theme values in components, Grid v2,
`slots` / `slotProps`, and the shared inputs once the forms move to the packages (#187, #188).

## Consequences

- The design stays as it is; changing it means changing `theme.ts` and the styled components, not a shared package.
- A shared component used in portal renders with portal's theme. It must work with any MUI theme, as package
  components should.
- If a dark mode or RTL is ever needed, revisit this decision rather than adding them to portal's own setup.
