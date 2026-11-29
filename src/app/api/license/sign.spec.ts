import { strict as assert } from "node:assert";
import { describe, it } from "node:test";

import { encodeAbiParameters, type Hex, keccak256, verifyMessage } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

import { hashV2, signLicense, V2_TTL } from "./sign.ts";

const privateKey = generatePrivateKey();
const signer = privateKeyToAccount(privateKey).address;

const licenseKey = "8a3c1b52-0d4e-4f7a-9b61-2c5e8f0a1d93";
const nonce: Hex = `0x${"ab".repeat(32)}`;
const status = "ACTIVE";
const now = 1_764_432_000_123;

// The v1 hash as the route computed it before v2, and as old clients compute it.
const v1Hash = keccak256(
  encodeAbiParameters([{ type: "bytes32" }, { type: "string" }, { type: "string" }], [nonce, licenseKey, status]),
);

// The v2 hash as the clients compute it, written out from ethberry/license-packages#359.
const clientV2Hash = (validUntil: number, test: boolean) =>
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
  void it("keeps the v1 signature byte for byte, as an old client verifies it", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, test: false, now });
    const old = await privateKeyToAccount(privateKey).signMessage({ message: { raw: v1Hash } });

    assert.equal(answer.signature, old);
    assert.equal(answer.nonce, nonce);
    assert.ok(await verifyMessage({ address: signer, message: { raw: v1Hash }, signature: answer.signature }));
  });

  void it("signs v2 so a new client verifies it", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, test: true, now });

    assert.equal(answer.status, status);
    assert.equal(answer.test, true);
    assert.equal(answer.validUntil, Math.floor(now / 1000) + V2_TTL);
    assert.ok(
      await verifyMessage({
        address: signer,
        message: { raw: clientV2Hash(answer.validUntil, true) },
        signature: answer.signatureV2,
      }),
    );
  });

  void it("binds test, validUntil and the version tag into the v2 signature", async () => {
    const answer = await signLicense({ privateKey, nonce, licenseKey, status, test: false, now });
    const verify = (raw: Hex) => verifyMessage({ address: signer, message: { raw }, signature: answer.signatureV2 });

    assert.equal(answer.test, false);
    assert.ok(await verify(hashV2(nonce, licenseKey, status, answer.validUntil, false)));
    assert.equal(await verify(hashV2(nonce, licenseKey, status, answer.validUntil, true)), false);
    assert.equal(await verify(hashV2(nonce, licenseKey, status, answer.validUntil + 1, false)), false);
    // A v2 signature never verifies as v1.
    assert.equal(await verify(v1Hash), false);
  });
});
