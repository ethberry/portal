"use client";

import { PropsWithChildren } from "react";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import { SnackbarProvider } from "notistack";

import { ApiProvider } from "@ethberry/provider-api";
import { LicenseProvider } from "@ethberry/provider-license";
import { LocalizationProvider, localizationSlice } from "@ethberry/provider-localization";
import { createStore, ReduxProvider } from "@ethberry/redux";

import { theme } from "../theme";
import { EnabledLanguages, i18n } from "../i18n";
import { ReactQueryClientProvider } from "./ReactQueryClientProvider";

export default function Providers({ children }: PropsWithChildren) {
  return (
    <ReduxProvider store={createStore([localizationSlice])}>
      <ReactQueryClientProvider>
        {/* The forms post to portal's own /api routes: an empty base URL is the site's own origin. */}
        <ApiProvider baseUrl="">
          <AppRouterCacheProvider>
            <ThemeProvider theme={theme}>
              <CssBaseline />
              <LocalizationProvider i18n={i18n} defaultLanguage={EnabledLanguages.EN}>
                <SnackbarProvider maxSnack={3} autoHideDuration={6000}>
                  {/* Portal checks its own license against its own /api/license; if that cannot answer, a first-time
                    visitor sees "Down for maintenance" (accepted by the owner, #184). A missing key shows the same. */}
                  <LicenseProvider licenseKey={process.env.NEXT_PUBLIC_ETHBERRY_LICENSE ?? ""}>
                    {children}
                  </LicenseProvider>
                </SnackbarProvider>
              </LocalizationProvider>
            </ThemeProvider>
          </AppRouterCacheProvider>
        </ApiProvider>
      </ReactQueryClientProvider>
    </ReduxProvider>
  );
}
