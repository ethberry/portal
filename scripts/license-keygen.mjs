// npm run license:keygen
//
// Generates the Ed25519 key pair that signs /api/license answers.
// The private key goes straight into the Vercel Production variable LICENSE_ED25519_PRIVATE_KEY (as a Secret, replacing
// any earlier value): it is never printed and never written to disk.
// Only the public key is printed, as the JWK `x` (base64url of the 32 raw bytes); the license packages take it in this
// form. Redeploy production afterwards: Vercel reads the variable when a deployment is built.
//
// Uses the project's Vercel CLI (devDependency `vercel`; npm scripts put node_modules/.bin first on PATH), logged in
// with access to the team `ethberrys-projects`.

import { generateKeyPairSync } from "node:crypto";
import { spawnSync } from "node:child_process";

const VARIABLE = "LICENSE_ED25519_PRIVATE_KEY";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");

const result = spawnSync(
  "vercel",
  [
    "env",
    "add",
    VARIABLE,
    "--environment",
    "production",
    "--sensitive",
    "--force",
    "--yes",
    "--project",
    "ethberry-portal",
    "--scope",
    "ethberrys-projects",
  ],
  {
    // The private key is passed on stdin only.
    input: privateKey.export({ format: "der", type: "pkcs8" }).toString("base64"),
    stdio: ["pipe", "ignore", "inherit"],
  },
);

if (result.error || result.status !== 0) {
  throw new Error(`Failed to store ${VARIABLE} in Vercel; no key was printed. Exit code: ${String(result.status)}`);
}

console.info(`Stored ${VARIABLE} (Production, Secret).`);
console.info(`Public key (JWK x): ${String(publicKey.export({ format: "jwk" }).x)}`);
