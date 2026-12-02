import { init, serveTunnelIntegration } from "@sentry/nextjs";

import { SENTRY_DSN, TRACES_SAMPLE_RATE } from "./lib/sentry";

if (SENTRY_DSN) {
  init({
    dsn: SENTRY_DSN,
    tracesSampleRate: TRACES_SAMPLE_RATE,
    // On Vercel the generated app/sentry-tunnel route answers the tunnel. With `intercept` on, the integration would
    // also answer it from the Node server's `emit`, past Next.js: Vercel then waits for the handler that never ran
    // and the function times out after 10 s (docs/sentry.md).
    integrations: [serveTunnelIntegration({ intercept: false })],
  });
}
