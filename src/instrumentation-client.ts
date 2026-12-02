import { captureRouterTransitionStart, init } from "@sentry/nextjs";

import { SENTRY_DSN, TRACES_SAMPLE_RATE } from "./lib/sentry";

if (SENTRY_DSN) {
  // The browser sends events to the managed tunnel that the server answers (serveTunnelIntegration), past ad-blockers.
  init({ dsn: SENTRY_DSN, tracesSampleRate: TRACES_SAMPLE_RATE, tunnel: true });
}

export const onRouterTransitionStart = captureRouterTransitionStart;
