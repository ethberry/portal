import { init, serveTunnelIntegration } from "@sentry/nextjs";

import { SENTRY_DSN, TRACES_SAMPLE_RATE } from "./lib/sentry";

if (SENTRY_DSN) {
  init({ dsn: SENTRY_DSN, tracesSampleRate: TRACES_SAMPLE_RATE, integrations: [serveTunnelIntegration()] });
}
