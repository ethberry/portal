import { strict as assert } from "node:assert";
import { afterEach, describe, it } from "node:test";

const DSN = "https://public@o0.ingest.sentry.io/0";

// The module reads the environment when it loads; a fresh query string loads a fresh copy for each case.
const loadDsn = async (env: Record<string, string>): Promise<string | undefined> => {
  Object.assign(process.env, env);
  const { SENTRY_DSN } = (await import(`./sentry.ts?case=${Math.random()}`)) as typeof import("./sentry.ts");
  return SENTRY_DSN;
};

void describe("SENTRY_DSN", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SENTRY_DSN;
    delete process.env.NEXT_PUBLIC_VERCEL_ENV;
  });

  void it("is empty locally even when .env.local holds the DSN", async () => {
    const dsn = await loadDsn({ NEXT_PUBLIC_SENTRY_DSN: DSN });
    assert.equal(dsn, undefined);
  });

  for (const vercelEnv of ["production", "preview"]) {
    void it(`is the DSN in a Vercel ${vercelEnv} deployment`, async () => {
      const dsn = await loadDsn({ NEXT_PUBLIC_SENTRY_DSN: DSN, NEXT_PUBLIC_VERCEL_ENV: vercelEnv });
      assert.equal(dsn, DSN);
    });
  }
});
