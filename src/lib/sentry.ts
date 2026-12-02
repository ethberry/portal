// Share of requests traced for performance. Our own choice: the site is small, and errors are always sent.
export const TRACES_SAMPLE_RATE = 0.2;

// Sentry starts only in Vercel deployments. Vercel sets NEXT_PUBLIC_VERCEL_ENV in its builds (system environment
// variables are exposed), and `vercel env pull` does not write it, so `next dev` and a local build keep local errors
// out of the cloud even when `.env.local` holds the DSN.
export const SENTRY_DSN = process.env.NEXT_PUBLIC_VERCEL_ENV ? process.env.NEXT_PUBLIC_SENTRY_DSN : undefined;
