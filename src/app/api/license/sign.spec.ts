import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { encodeAbiParameters, type Hex, keccak256, verifyMessage } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

import { hashLicense, signLicense, TTL } from "./sign.ts";

const privateKey = generatePrivateKey();
const signer = privateKeyToAccount(privateKey).address;

const licenseKey = "8a3c1b52-0d4e-4f7a-9b61-2c5e8f0a1d93";
const nonce: Hex = `0x${"ab".repeat(32)}`;
const status = "ACTIVE";
const now = 1_764_432_000_123;

// The hash as the clients compute it, written out from ethberry/license-packages#359.
const clientHash = (validUntil: number) =>
  keccak256(
    encodeAbiParameters(
      [{ type: "string" }, { type: "bytes32" }, { type: "string" }, { type: "string" }, { type: "uint64" }],
      ["ethberry-license-v2", nonce, licenseKey, status, BigInt(validUntil)],
    ),
  );

void describe("signLicense", () => {
  void it("answers with exactly the fields of the wire format", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, now });

    assert.deepEqual(Object.keys(answer).sort(), ["nonce", "signature", "status", "validUntil"]);
    assert.equal(answer.nonce, nonce);
    assert.equal(answer.status, status);
    assert.equal(answer.validUntil, Math.floor(now / 1000) + TTL);
  });

  void it("signs so a client verifies it", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, now });

    assert.ok(
      await verifyMessage({
        address: signer,
        message: { raw: clientHash(answer.validUntil) },
        signature: answer.signature,
      }),
    );
  });

  void it("binds status and validUntil into the signature, and older formats no longer verify", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, now });
    const verify = (raw: Hex) => verifyMessage({ address: signer, message: { raw }, signature: answer.signature });

    assert.ok(await verify(hashLicense(nonce, licenseKey, status, answer.validUntil)));
    assert.equal(await verify(hashLicense(nonce, licenseKey, "REVOKED", answer.validUntil)), false);
    assert.equal(await verify(hashLicense(nonce, licenseKey, status, answer.validUntil + 1)), false);

    // The format with the test flag no longer verifies.
    const withTest = keccak256(
      encodeAbiParameters(
        [
          { type: "string" },
          { type: "bytes32" },
          { type: "string" },
          { type: "string" },
          { type: "uint64" },
          { type: "bool" },
        ],
        ["ethberry-license-v2", nonce, licenseKey, status, BigInt(answer.validUntil), false],
      ),
    );
    assert.equal(await verify(withTest), false);

    // The v1 hash no longer verifies either.
    const v1Hash = keccak256(
      encodeAbiParameters([{ type: "bytes32" }, { type: "string" }, { type: "string" }], [nonce, licenseKey, status]),
    );
    assert.equal(await verify(v1Hash), false);
  });
});
