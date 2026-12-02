# Sentry

Errors and a share of traces of the deployed site go to Sentry through `@sentry/nextjs`.

## Where it starts

- `src/instrumentation-client.ts` (browser), `src/sentry.server.config.ts` (Node.js) and `src/sentry.edge.config.ts` (edge), loaded by `src/instrumentation.ts`. Server request errors are reported by `onRequestError`.
- All three call `init` only when `SENTRY_DSN` from `src/lib/sentry.ts` is set. It is `NEXT_PUBLIC_SENTRY_DSN`, but only in a Vercel deployment: `NEXT_PUBLIC_VERCEL_ENV` must be set too.
- Vercel sets `NEXT_PUBLIC_VERCEL_ENV` in its builds because the project exposes system environment variables. `vercel env pull` does not write it, so `next dev` and a local `next build` never report to Sentry, even with the DSN in `.env.local`. Production and Preview deployments report.
- The trace share is `TRACES_SAMPLE_RATE` in `src/lib/sentry.ts`. Errors are always sent.

## Tunnel

The browser sends events to the site itself (`tunnel: true`, a path derived from the DSN), so ad-blockers do not drop them. In Vercel builds `withSentryConfig` writes the route `app/sentry-tunnel/route` and a rewrite that sends every request with `content-type: application/x-sentry-envelope` to it; the route forwards the envelope to Sentry and answers with Sentry's status.

`serveTunnelIntegration` in the server `init` is set with `intercept: false`, so only that route answers the tunnel; the integration keeps tunnel requests out of traces. Do not turn `intercept` on (its default) while the site runs on Vercel. It patches `emit` of the Node server on the first request and answers later tunnel requests itself, before Next.js sees them. Every tunnel request to a warm instance then ends with "Task timed out after 10 seconds": the browser gets its answer, but Vercel waits for the Next.js handler that never runs. `@sentry/nextjs` itself does not intercept on Vercel for this reason.

To check it in production, look at the function invocations of the route `/sentry-tunnel` (`vercel logs function-invocations -e production`, last 30 minutes on the Hobby plan): `errorCode` must be empty for warm (`hot`) starts too.

## Build

`withSentryConfig` in `next.config.ts` uploads source maps when `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN` are set. Vercel cron monitors are off (`automaticVercelMonitors: false`).
