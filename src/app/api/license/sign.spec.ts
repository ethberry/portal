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
const clientHash = (validUntil: number, test: boolean) =>
  keccak256(
    encodeAbiParameters(
      [
        { type: "string" },
        { type: "bytes32" },
        { type: "string" },
        { type: "string" },
        { type: "uint64" },
        { type: "bool" },
      ],
      ["ethberry-license-v2", nonce, licenseKey, status, BigInt(validUntil), test],
    ),
  );

void describe("signLicense", () => {
  void it("answers with exactly the fields of the wire format", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, test: true, now });

    assert.deepEqual(Object.keys(answer).sort(), ["nonce", "signature", "status", "test", "validUntil"]);
    assert.equal(answer.nonce, nonce);
    assert.equal(answer.status, status);
    assert.equal(answer.test, true);
    assert.equal(answer.validUntil, Math.floor(now / 1000) + TTL);
  });

  void it("signs so a client verifies it", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, test: true, now });

    assert.ok(
      await verifyMessage({
        address: signer,
        message: { raw: clientHash(answer.validUntil, true) },
        signature: answer.signature,
      }),
    );
  });

  void it("binds test and validUntil into the signature, and the old hash no longer verifies", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, test: false, now });
    const verify = (raw: Hex) => verifyMessage({ address: signer, message: { raw }, signature: answer.signature });

    assert.equal(answer.test, false);
    assert.ok(await verify(hashLicense(nonce, licenseKey, status, answer.validUntil, false)));
    assert.equal(await verify(hashLicense(nonce, licenseKey, status, answer.validUntil, true)), false);
    assert.equal(await verify(hashLicense(nonce, licenseKey, status, answer.validUntil + 1, false)), false);

    // The old (v1) hash no longer verifies, so an old client rejects the answer instead of trusting it.
    const v1Hash = keccak256(
      encodeAbiParameters([{ type: "bytes32" }, { type: "string" }, { type: "string" }], [nonce, licenseKey, status]),
    );
    assert.equal(await verify(v1Hash), false);
  });
});
